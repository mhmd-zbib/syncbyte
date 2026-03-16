package dev.syncbyte.module.media.service;

import dev.syncbyte.config.MinioProperties;
import dev.syncbyte.module.lesson.entity.Lesson;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import dev.syncbyte.module.lesson.repository.LessonRepository;
import dev.syncbyte.module.media.entity.TranscodeJob;
import dev.syncbyte.module.media.entity.VideoRendition;
import dev.syncbyte.module.media.entity.VideoStorageMeta;
import dev.syncbyte.module.media.enums.RenditionStatus;
import dev.syncbyte.module.media.enums.StorageTier;
import dev.syncbyte.module.media.enums.TranscodeJobStatus;
import dev.syncbyte.module.media.repository.TranscodeJobRepository;
import dev.syncbyte.module.media.repository.VideoRenditionRepository;
import dev.syncbyte.module.media.repository.VideoStorageMetaRepository;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Phase 2 — Multi-Quality Transcoding Pipeline.
 *
 * <p>Workflow:
 * <ol>
 *   <li>Caller invokes {@link #queueJob} which persists a {@link TranscodeJob} as QUEUED.</li>
 *   <li>{@link TranscodeJobScheduler} polls the queue every 30 s, claims QUEUED jobs and calls
 *       {@link #processJob(UUID)} on the async thread pool.</li>
 *   <li>Each job downloads the raw video, transcodes a separate audio track and each video
 *       quality independently, uploading each rendition to MinIO as it completes.</li>
 *   <li>The master manifest is regenerated after every rendition, enabling the player to start
 *       with 360p while higher qualities are still transcoding (progressive availability).</li>
 *   <li>On total failure the job is marked FAILED; the scheduler retries up to
 *       {@code maxAttempts} times, then permanently fails and marks the lesson FAILED.</li>
 * </ol>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TranscodeService {

    // -----------------------------------------------------------------------
    // Quality presets
    // -----------------------------------------------------------------------

    private record QualityPreset(
            String name, int width, int height,
            String videoBitrate, String bufSize, int bandwidth) {}

    private static final List<QualityPreset> VIDEO_PRESETS = List.of(
            new QualityPreset("360p",   640,  360,  "800k",  "1600k",   800_000),
            new QualityPreset("480p",   842,  480,  "1400k", "2800k", 1_400_000),
            new QualityPreset("720p",  1280,  720,  "2800k", "5600k", 2_800_000),
            new QualityPreset("1080p", 1920, 1080,  "5000k","10000k", 5_000_000)
    );

    private static final String AUDIO_QUALITY   = "audio";
    private static final String AUDIO_BITRATE   = "128k";
    private static final int    AUDIO_BANDWIDTH = 128_000;
    private static final String HLS_CODEC_VIDEO = "avc1.4d401f";
    private static final String HLS_CODEC_AUDIO = "mp4a.40.2";

    // -----------------------------------------------------------------------
    // Dependencies
    // -----------------------------------------------------------------------

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;
    private final LessonRepository lessonRepository;
    private final TranscodeJobRepository jobRepository;
    private final VideoRenditionRepository renditionRepository;

    // -----------------------------------------------------------------------
    // Public API
    // -----------------------------------------------------------------------

    /**
     * Enqueues a transcoding job for the given lesson.
     * No-op if an active job (QUEUED or PROCESSING) already exists.
     */
    public void queueJob(UUID lessonId, UUID courseId, String rawObjectKey) {
        boolean active = jobRepository.existsByLessonIdAndStatusIn(
                lessonId, List.of(TranscodeJobStatus.QUEUED, TranscodeJobStatus.PROCESSING));
        if (active) {
            log.info("Transcode job already active for lesson {}, skipping", lessonId);
            return;
        }

        TranscodeJob job = TranscodeJob.builder()
                .lessonId(lessonId)
                .courseId(courseId)
                .rawObjectKey(rawObjectKey)
                .status(TranscodeJobStatus.QUEUED)
                .attemptCount(0)
                .maxAttempts(3)
                .build();
        jobRepository.save(job);
        log.info("Queued transcode job {} for lesson {}", job.getId(), lessonId);
    }

    /**
     * Processes a previously claimed {@link TranscodeJob}.
     * Called by {@link TranscodeJobScheduler} — the job is already in PROCESSING state.
     */
    @Async("transcodeExecutor")
    public void processJob(UUID jobId) {
        TranscodeJob job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found: " + jobId));

        log.info("Processing transcode job {} for lesson {} (attempt {}/{})",
                job.getId(), job.getLessonId(), job.getAttemptCount(), job.getMaxAttempts());

        setLessonStatus(job.getLessonId(), VideoStatus.PROCESSING);
        initRenditions(job.getLessonId());

        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("sb-transcode-" + job.getLessonId() + "-");
            Path inputPath = tempDir.resolve("raw.mp4");
            downloadRaw(job.getRawObjectKey(), inputPath);

            String hlsBase = "courses/%s/lessons/%s/hls".formatted(job.getCourseId(), job.getLessonId());

            // 1. Transcode audio as a separate track (shared across all video renditions)
            boolean audioReady = transcodeAudio(job.getLessonId(), inputPath, tempDir, hlsBase);

            // 2. Transcode each video quality independently
            List<String> readyQualities = new ArrayList<>();
            for (QualityPreset preset : VIDEO_PRESETS) {
                boolean ready = transcodeVideoQuality(job.getLessonId(), inputPath, tempDir, hlsBase, preset);
                if (ready) {
                    readyQualities.add(preset.name());
                    // Progressive: update master manifest after every completed quality
                    uploadMasterManifest(tempDir, hlsBase, readyQualities, audioReady);
                    // Lesson becomes READY as soon as the first quality is available
                    if (readyQualities.size() == 1) {
                        setLessonStatusAndHlsKey(job.getLessonId(), VideoStatus.READY, hlsBase);
                        log.info("Lesson {} is now READY (360p available)", job.getLessonId());
                    }
                }
            }

            if (readyQualities.isEmpty()) {
                throw new RuntimeException("All quality variants failed — check FFmpeg logs");
            }

            // Final master manifest with all ready qualities
            uploadMasterManifest(tempDir, hlsBase, readyQualities, audioReady);

            markJobCompleted(job);
            log.info("Transcode complete: lesson={}, readyQualities={}", job.getLessonId(), readyQualities);

        } catch (Exception e) {
            log.error("Transcode job {} failed: {}", job.getId(), e.getMessage(), e);
            handleJobFailure(job, e.getMessage());
        } finally {
            deleteTempDir(tempDir);
        }
    }

    // -----------------------------------------------------------------------
    // Audio transcoding
    // -----------------------------------------------------------------------

    /**
     * Extracts and encodes a single high-quality AAC audio track shared by all video renditions.
     * Encoding audio once keeps file sizes down and ensures consistent audio quality during
     * video quality switches.
     */
    private boolean transcodeAudio(UUID lessonId, Path inputPath, Path tempDir, String hlsBase) {
        Path audioDir = tempDir.resolve(AUDIO_QUALITY);
        updateRenditionStatus(lessonId, AUDIO_QUALITY, RenditionStatus.PROCESSING, null);
        try {
            Files.createDirectories(audioDir);

            List<String> cmd = List.of(
                    "ffmpeg", "-y",
                    "-i", inputPath.toAbsolutePath().toString(),
                    "-vn",                              // no video
                    "-c:a", "aac",
                    "-b:a", AUDIO_BITRATE,
                    "-ar", "44100",
                    "-hls_time", "6",
                    "-hls_playlist_type", "vod",
                    "-hls_segment_filename", audioDir.resolve("seg_%03d.ts").toAbsolutePath().toString(),
                    audioDir.resolve("index.m3u8").toAbsolutePath().toString()
            );

            runFfmpeg(cmd, AUDIO_QUALITY);
            uploadDirectory(audioDir, hlsBase + "/" + AUDIO_QUALITY);

            String manifestKey = hlsBase + "/" + AUDIO_QUALITY + "/index.m3u8";
            updateRenditionStatus(lessonId, AUDIO_QUALITY, RenditionStatus.READY, manifestKey);
            log.info("Audio track ready for lesson {}", lessonId);
            return true;

        } catch (Exception e) {
            log.warn("Audio transcoding failed for lesson {}: {}", lessonId, e.getMessage());
            updateRenditionStatus(lessonId, AUDIO_QUALITY, RenditionStatus.FAILED, null);
            return false;
        }
    }

    // -----------------------------------------------------------------------
    // Video quality transcoding
    // -----------------------------------------------------------------------

    /**
     * Transcodes one video quality rendition with no audio (audio is a separate track).
     * Partial segments from a failed transcode are discarded before returning false.
     */
    private boolean transcodeVideoQuality(UUID lessonId, Path inputPath, Path tempDir,
                                          String hlsBase, QualityPreset preset) {
        Path qualityDir = tempDir.resolve(preset.name());
        updateRenditionStatus(lessonId, preset.name(), RenditionStatus.PROCESSING, null);
        try {
            Files.createDirectories(qualityDir);

            List<String> cmd = List.of(
                    "ffmpeg", "-y",
                    "-i", inputPath.toAbsolutePath().toString(),
                    "-an",                              // no audio — separate track
                    "-c:v", "libx264",
                    "-preset", "fast",
                    "-vf", "scale=%d:%d".formatted(preset.width(), preset.height()),
                    "-maxrate", preset.videoBitrate(),
                    "-bufsize", preset.bufSize(),
                    "-hls_time", "6",
                    "-hls_playlist_type", "vod",
                    "-hls_segment_filename", qualityDir.resolve("seg_%03d.ts").toAbsolutePath().toString(),
                    qualityDir.resolve("index.m3u8").toAbsolutePath().toString()
            );

            runFfmpeg(cmd, preset.name());
            uploadDirectory(qualityDir, hlsBase + "/" + preset.name());

            String manifestKey = hlsBase + "/" + preset.name() + "/index.m3u8";
            updateRenditionStatus(lessonId, preset.name(), RenditionStatus.READY, manifestKey);
            log.info("Quality {} ready for lesson {}", preset.name(), lessonId);
            return true;

        } catch (Exception e) {
            log.warn("Quality {} failed for lesson {}: {}", preset.name(), lessonId, e.getMessage());
            // Discard any partial segments — never serve incomplete renditions
            deletePartialSegments(qualityDir);
            updateRenditionStatus(lessonId, preset.name(), RenditionStatus.FAILED, null);
            return false;
        }
    }

    // -----------------------------------------------------------------------
    // Master manifest (updated progressively)
    // -----------------------------------------------------------------------

    /**
     * Generates and uploads the HLS master manifest containing only READY renditions.
     * Called after each quality completes so the player can start as soon as 360p is ready.
     *
     * <p>With separate audio:
     * <pre>
     * #EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",...,URI="audio/index.m3u8"
     * #EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360,CODECS="avc1...,mp4a...",AUDIO="audio"
     * 360p/index.m3u8
     * </pre>
     */
    private void uploadMasterManifest(Path tempDir, String hlsBase,
                                      List<String> readyVideoQualities, boolean audioReady) throws Exception {
        StringBuilder sb = new StringBuilder();
        sb.append("#EXTM3U\n");
        sb.append("#EXT-X-VERSION:3\n\n");

        if (audioReady) {
            sb.append("#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",NAME=\"Default\",")
              .append("DEFAULT=YES,AUTOSELECT=YES,URI=\"audio/index.m3u8\"\n\n");
        }

        for (String quality : readyVideoQualities) {
            QualityPreset p = VIDEO_PRESETS.stream()
                    .filter(pr -> pr.name().equals(quality))
                    .findFirst()
                    .orElseThrow();

            if (audioReady) {
                sb.append("#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d,CODECS=\"%s,%s\",AUDIO=\"audio\"\n"
                        .formatted(p.bandwidth() + AUDIO_BANDWIDTH, p.width(), p.height(),
                                HLS_CODEC_VIDEO, HLS_CODEC_AUDIO));
            } else {
                sb.append("#EXT-X-STREAM-INF:BANDWIDTH=%d,RESOLUTION=%dx%d\n"
                        .formatted(p.bandwidth(), p.width(), p.height()));
            }
            sb.append("%s/index.m3u8\n".formatted(quality));
        }

        Path masterPath = tempDir.resolve("master.m3u8");
        Files.writeString(masterPath, sb.toString());

        try (InputStream is = Files.newInputStream(masterPath)) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(minioProperties.getBucket())
                            .object(hlsBase + "/master.m3u8")
                            .stream(is, Files.size(masterPath), -1)
                            .contentType("application/vnd.apple.mpegurl")
                            .build()
            );
        }
    }

    // -----------------------------------------------------------------------
    // Job state management
    // -----------------------------------------------------------------------

    private void markJobCompleted(TranscodeJob job) {
        job.setStatus(TranscodeJobStatus.COMPLETED);
        job.setCompletedAt(java.time.Instant.now());
        job.setErrorMessage(null);
        jobRepository.save(job);
    }

    private void handleJobFailure(TranscodeJob job, String errorMessage) {
        job.setErrorMessage(errorMessage);
        if (job.getAttemptCount() >= job.getMaxAttempts()) {
            job.setStatus(TranscodeJobStatus.PERMANENTLY_FAILED);
            setLessonStatus(job.getLessonId(), VideoStatus.FAILED);
            log.error("Lesson {} permanently failed after {} attempt(s)", job.getLessonId(), job.getAttemptCount());
        } else {
            // Scheduler will re-queue on next tick
            job.setStatus(TranscodeJobStatus.FAILED);
        }
        jobRepository.save(job);
    }

    // -----------------------------------------------------------------------
    // Rendition state helpers
    // -----------------------------------------------------------------------

    /** Pre-create PENDING rendition records for all qualities (idempotent on retry). */
    private void initRenditions(UUID lessonId) {
        renditionRepository.deleteByLessonId(lessonId);

        List<VideoRendition> renditions = new ArrayList<>();
        renditions.add(buildRendition(lessonId, AUDIO_QUALITY));
        for (QualityPreset p : VIDEO_PRESETS) {
            renditions.add(buildRendition(lessonId, p.name()));
        }
        renditionRepository.saveAll(renditions);
    }

    private VideoRendition buildRendition(UUID lessonId, String quality) {
        return VideoRendition.builder()
                .lessonId(lessonId)
                .quality(quality)
                .status(RenditionStatus.PENDING)
                .build();
    }

    private void updateRenditionStatus(UUID lessonId, String quality, RenditionStatus status, String manifestKey) {
        renditionRepository.findByLessonIdAndQuality(lessonId, quality).ifPresent(r -> {
            r.setStatus(status);
            r.setManifestKey(manifestKey);
            renditionRepository.save(r);
        });
    }

    // -----------------------------------------------------------------------
    // Lesson state helpers
    // -----------------------------------------------------------------------

    private void setLessonStatus(UUID lessonId, VideoStatus status) {
        lessonRepository.findById(lessonId).ifPresent(l -> {
            l.setVideoStatus(status);
            lessonRepository.save(l);
        });
    }

    private void setLessonStatusAndHlsKey(UUID lessonId, VideoStatus status, String hlsKey) {
        lessonRepository.findById(lessonId).ifPresent(l -> {
            l.setVideoStatus(status);
            l.setHlsKey(hlsKey);
            lessonRepository.save(l);
        });
    }

    // -----------------------------------------------------------------------
    // FFmpeg helpers
    // -----------------------------------------------------------------------

    private void runFfmpeg(List<String> cmd, String label) throws Exception {
        log.debug("FFmpeg [{}]: {}", label, String.join(" ", cmd));
        ProcessBuilder pb = new ProcessBuilder(cmd).redirectErrorStream(true);
        Process proc = pb.start();

        try (BufferedReader br = new BufferedReader(new InputStreamReader(proc.getInputStream()))) {
            String line;
            while ((line = br.readLine()) != null) {
                log.trace("[ffmpeg:{}] {}", label, line);
            }
        }

        int exit = proc.waitFor();
        if (exit != 0) {
            throw new RuntimeException("FFmpeg exited with code " + exit + " for: " + label);
        }
    }

    // -----------------------------------------------------------------------
    // MinIO helpers
    // -----------------------------------------------------------------------

    private void downloadRaw(String objectKey, Path dest) throws Exception {
        try (InputStream is = minioClient.getObject(
                GetObjectArgs.builder()
                        .bucket(minioProperties.getBucket())
                        .object(objectKey)
                        .build())) {
            Files.copy(is, dest, StandardCopyOption.REPLACE_EXISTING);
        }
        log.debug("Downloaded raw: {} -> {}", objectKey, dest);
    }

    private void uploadDirectory(Path dir, String baseKey) throws Exception {
        try (Stream<Path> stream = Files.walk(dir)) {
            List<Path> files = stream.filter(Files::isRegularFile).toList();
            for (Path file : files) {
                String relative = dir.relativize(file).toString().replace(File.separator, "/");
                String objectKey = baseKey + "/" + relative;
                String contentType = file.toString().endsWith(".m3u8")
                        ? "application/vnd.apple.mpegurl" : "video/MP2T";
                try (InputStream is = Files.newInputStream(file)) {
                    minioClient.putObject(
                            PutObjectArgs.builder()
                                    .bucket(minioProperties.getBucket())
                                    .object(objectKey)
                                    .stream(is, Files.size(file), -1)
                                    .contentType(contentType)
                                    .build()
                    );
                }
                log.debug("Uploaded: {}", objectKey);
            }
        }
    }

    // -----------------------------------------------------------------------
    // Cleanup helpers
    // -----------------------------------------------------------------------

    /** Removes partial/incomplete segments from a failed quality transcode. */
    private void deletePartialSegments(Path qualityDir) {
        if (!Files.exists(qualityDir)) return;
        try (Stream<Path> paths = Files.walk(qualityDir)) {
            paths.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException ignored) {}
            });
        } catch (IOException e) {
            log.warn("Could not delete partial segments in {}: {}", qualityDir, e.getMessage());
        }
    }

    private void deleteTempDir(Path dir) {
        if (dir == null) return;
        try (Stream<Path> paths = Files.walk(dir)) {
            paths.sorted(Comparator.reverseOrder()).forEach(p -> {
                try { Files.deleteIfExists(p); } catch (IOException ignored) {}
            });
        } catch (IOException e) {
            log.warn("Temp cleanup failed: {}", e.getMessage());
        }
    }
}
