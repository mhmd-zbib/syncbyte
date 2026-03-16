package dev.syncbyte.module.media.service;

import dev.syncbyte.common.enums.UploadStatus;
import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.config.MinioProperties;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.lesson.entity.Lesson;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import dev.syncbyte.module.lesson.repository.LessonRepository;
import dev.syncbyte.module.media.dto.*;
import dev.syncbyte.module.media.entity.UploadSession;
import dev.syncbyte.module.media.entity.VideoChunk;
import dev.syncbyte.module.media.enums.ChunkStatus;
import dev.syncbyte.module.media.mapper.UploadSessionMapper;
import dev.syncbyte.module.media.repository.UploadSessionRepository;
import dev.syncbyte.module.media.repository.VideoChunkRepository;
import io.minio.*;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.StatObjectArgs;
import io.minio.StatObjectResponse;
import io.minio.http.Method;
import io.minio.messages.DeleteObject;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * Chunked video upload service.
 *
 * <p>Uses a compose-based multipart strategy compatible with MinIO SDK 8.5.7:
 * <ol>
 *   <li>Each chunk is uploaded as a separate MinIO object via a presigned PUT URL.</li>
 *   <li>After all chunks are acknowledged, {@code composeObject} assembles them into the final video.</li>
 *   <li>Chunk objects are deleted after composition (or on abort).</li>
 * </ol>
 *
 * <p>Object layout inside the {@code syncbyte} bucket:
 * <pre>
 *   courses/{courseId}/lessons/{lessonId}/{filename}           <- final assembled video
 *   courses/{courseId}/lessons/{lessonId}/.chunks/{uploadId}/part_{n}  <- temporary chunks
 * </pre>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MediaService {

    private static final long PART_SIZE = 10L * 1024 * 1024; // 10 MB per chunk

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;
    private final LessonRepository lessonRepository;
    private final UploadSessionRepository uploadSessionRepository;
    private final VideoChunkRepository videoChunkRepository;
    private final UploadSessionMapper uploadSessionMapper;
    private final TranscodeService transcodeService;

    // -----------------------------------------------------------------------
    // Legacy single-presign (backwards compatible)
    // -----------------------------------------------------------------------

    @Transactional
    public PresignResponse presignVideoUpload(PresignRequest request, User user) {
        Lesson lesson = findLessonWithOwnerCheck(request.lessonId(), user);
        String objectKey = buildFinalObjectKey(lesson.getCourse().getId(), request.lessonId(), request.filename());
        String url = generatePresignedPutUrl(objectKey);

        lesson.setVideoKey(objectKey);
        lessonRepository.save(lesson);

        return new PresignResponse(url, objectKey, minioProperties.getPresignExpirySeconds());
    }

    // -----------------------------------------------------------------------
    // Multipart — Step 1: initiate
    // -----------------------------------------------------------------------

    /**
     * Creates the upload session in the database and pre-allocates VideoChunk records.
     * No MinIO API call is made here — MinIO is only contacted when presigning part URLs.
     */
    @Transactional
    public StartMultipartResponse initiateMultipartUpload(StartMultipartRequest request, User user) {
        Lesson lesson = findLessonWithOwnerCheck(request.lessonId(), user);

        String uploadId = UUID.randomUUID().toString();
        String objectKey = buildFinalObjectKey(lesson.getCourse().getId(), request.lessonId(), request.filename());
        long totalParts = (request.size() + PART_SIZE - 1) / PART_SIZE;

        UploadSession session = uploadSessionMapper.toEntity(
                request, uploadId, objectKey, minioProperties.getBucket(), PART_SIZE, totalParts);
        uploadSessionRepository.save(session);

        List<VideoChunk> chunks = new ArrayList<>();
        for (int i = 1; i <= totalParts; i++) {
            long chunkSize = (i < totalParts) ? PART_SIZE : (request.size() - (totalParts - 1) * PART_SIZE);
            chunks.add(VideoChunk.builder()
                    .uploadId(uploadId)
                    .partNumber(i)
                    .size(chunkSize)
                    .status(ChunkStatus.PENDING)
                    .build());
        }
        videoChunkRepository.saveAll(chunks);

        // Mark lesson as uploading
        lesson.setVideoStatus(VideoStatus.UPLOADING);
        lessonRepository.save(lesson);

        return new StartMultipartResponse(uploadId, objectKey, PART_SIZE, totalParts);
    }

    // -----------------------------------------------------------------------
    // Multipart — Step 2: presign parts
    // -----------------------------------------------------------------------

    /**
     * Generates a presigned PUT URL for each requested part.
     * Each part is a separate MinIO object stored under the {@code .chunks/} prefix.
     */
    @Transactional(readOnly = true)
    public PresignPartsResponse presignParts(PresignPartsRequest request, User user) {
        UploadSession session = findSessionWithOwnerCheck(request.uploadId(), user);

        List<PresignPartsResponse.PresignPart> parts = request.parts().stream()
                .map(partNumber -> {
                    String chunkKey = buildChunkKey(session.getObjectKey(), session.getUploadId(), partNumber);
                    String url = generatePresignedPutUrl(chunkKey);
                    return new PresignPartsResponse.PresignPart(partNumber, url);
                })
                .collect(Collectors.toList());

        return new PresignPartsResponse(parts);
    }

    // -----------------------------------------------------------------------
    // Multipart — Step 3: acknowledge each uploaded chunk
    // -----------------------------------------------------------------------

    @Transactional
    public ChunkAckResponse ackChunk(ChunkAckRequest request, User user) {
        UploadSession session = findSessionWithOwnerCheck(request.uploadId(), user);

        VideoChunk chunk = videoChunkRepository
                .findByUploadIdAndPartNumber(request.uploadId(), request.partNumber())
                .orElseThrow(() -> new AppException(
                        "Chunk " + request.partNumber() + " not found for upload " + request.uploadId(),
                        HttpStatus.NOT_FOUND));

        chunk.setEtag(request.etag());
        chunk.setStatus(ChunkStatus.UPLOADED);
        videoChunkRepository.save(chunk);

        if (session.getStatus() == UploadStatus.INITIATED) {
            session.setStatus(UploadStatus.UPLOADING);
            uploadSessionRepository.save(session);
        }

        int uploaded = videoChunkRepository.countByUploadIdAndStatus(request.uploadId(), ChunkStatus.UPLOADED);
        int total = (int) session.getTotalParts();

        return new ChunkAckResponse(request.partNumber(), uploaded, total, uploaded == total);
    }

    // -----------------------------------------------------------------------
    // Multipart — Step 4: compose and complete
    // -----------------------------------------------------------------------

    /**
     * Assembles all uploaded chunks into the final video object using MinIO's
     * {@code composeObject} API, then removes the temporary chunk objects.
     * After assembly, kicks off async FFmpeg transcoding.
     */
    @Transactional
    public CompleteMultipartResponse completeMultipartUpload(CompleteMultipartRequest request, User user) {
        UploadSession session = findSessionWithOwnerCheck(request.uploadId(), user);

        List<VideoChunk> chunks = videoChunkRepository
                .findByUploadIdOrderByPartNumberAsc(request.uploadId());

        boolean allUploaded = chunks.stream().allMatch(c -> c.getStatus() == ChunkStatus.UPLOADED);
        if (!allUploaded) {
            throw new AppException("Not all chunks have been acknowledged — cannot complete upload",
                    HttpStatus.BAD_REQUEST);
        }

        // Build compose sources in ascending part order
        List<ComposeSource> sources = chunks.stream()
                .map(c -> ComposeSource.builder()
                        .bucket(session.getBucket())
                        .object(buildChunkKey(session.getObjectKey(), session.getUploadId(), c.getPartNumber()))
                        .build())
                .collect(Collectors.toList());

        try {
            minioClient.composeObject(
                    ComposeObjectArgs.builder()
                            .bucket(session.getBucket())
                            .object(session.getObjectKey())
                            .sources(sources)
                            .build()
            );
        } catch (Exception e) {
            session.setStatus(UploadStatus.FAILED);
            uploadSessionRepository.save(session);
            throw new AppException("Failed to assemble video chunks: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }

        // Verify assembled object size matches declared total size
        try {
            StatObjectResponse stat = minioClient.statObject(
                    StatObjectArgs.builder()
                            .bucket(session.getBucket())
                            .object(session.getObjectKey())
                            .build()
            );
            if (stat.size() != session.getTotalSize()) {
                session.setStatus(UploadStatus.FAILED);
                uploadSessionRepository.save(session);
                throw new AppException(
                        "Assembled size mismatch: expected %d bytes but got %d".formatted(
                                session.getTotalSize(), stat.size()),
                        HttpStatus.BAD_REQUEST);
            }
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.warn("Could not stat assembled object for upload {}: {}", session.getUploadId(), e.getMessage());
        }

        // Remove temporary chunk objects
        removeChunkObjects(session, chunks);

        session.setStatus(UploadStatus.COMPLETED);
        uploadSessionRepository.save(session);

        // Update lesson
        Lesson lesson = lessonRepository.findByIdWithCourse(session.getLessonId())
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        lesson.setVideoKey(session.getObjectKey());
        lesson.setVideoStatus(VideoStatus.UPLOADED);
        lessonRepository.save(lesson);

        // Enqueue transcoding job — worker picks it up asynchronously
        transcodeService.queueJob(lesson.getId(), lesson.getCourse().getId(), session.getObjectKey());

        return new CompleteMultipartResponse(session.getObjectKey(), null);
    }

    // -----------------------------------------------------------------------
    // Multipart — abort
    // -----------------------------------------------------------------------

    @Transactional
    public void abortMultipartUpload(String uploadId, User user) {
        UploadSession session = findSessionWithOwnerCheck(uploadId, user);

        List<VideoChunk> chunks = videoChunkRepository.findByUploadIdOrderByPartNumberAsc(uploadId);
        removeChunkObjects(session, chunks);

        session.setStatus(UploadStatus.ABORTED);
        uploadSessionRepository.save(session);
        videoChunkRepository.deleteByUploadId(uploadId);
    }

    // -----------------------------------------------------------------------
    // Upload session status / resume
    // -----------------------------------------------------------------------

    @Transactional(readOnly = true)
    public UploadResumeResponse getUploadStatus(String uploadId, User user) {
        UploadSession session = findSessionWithOwnerCheck(uploadId, user);
        List<Integer> uploadedParts = videoChunkRepository
                .findByUploadIdOrderByPartNumberAsc(uploadId)
                .stream()
                .filter(c -> c.getStatus() == ChunkStatus.UPLOADED)
                .map(VideoChunk::getPartNumber)
                .collect(Collectors.toList());
        return new UploadResumeResponse(
                session.getUploadId(),
                session.getObjectKey(),
                session.getFilename(),
                session.getTotalParts(),
                session.getPartSize(),
                session.getStatus(),
                uploadedParts
        );
    }

    // -----------------------------------------------------------------------
    // Private helpers
    // -----------------------------------------------------------------------

    private Lesson findLessonWithOwnerCheck(UUID lessonId, User user) {
        Lesson lesson = lessonRepository.findByIdWithCourse(lessonId)
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        UUID ownerId = lesson.getCourse().getContent().getUser().getId();
        if (!ownerId.equals(user.getId())) {
            throw new AppException("You do not have permission to upload to this lesson",
                    HttpStatus.FORBIDDEN);
        }
        return lesson;
    }

    private UploadSession findSessionWithOwnerCheck(String uploadId, User user) {
        UploadSession session = uploadSessionRepository.findByUploadId(uploadId)
                .orElseThrow(() -> new AppException("Upload session not found", HttpStatus.NOT_FOUND));
        Lesson lesson = lessonRepository.findByIdWithCourse(session.getLessonId())
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        UUID ownerId = lesson.getCourse().getContent().getUser().getId();
        if (!ownerId.equals(user.getId())) {
            throw new AppException("You do not have permission to access this upload",
                    HttpStatus.FORBIDDEN);
        }
        return session;
    }

    /**
     * Final video object key: {@code courses/{courseId}/lessons/{lessonId}/{sanitizedFilename}}
     */
    private String buildFinalObjectKey(UUID courseId, UUID lessonId, String filename) {
        return "courses/%s/lessons/%s/%s".formatted(courseId, lessonId, sanitize(filename));
    }

    /**
     * Temporary chunk key: {@code courses/{courseId}/lessons/{lessonId}/.chunks/{uploadId}/part_{n}}
     * Derived from the final object key so no extra state needs to be stored.
     */
    private String buildChunkKey(String finalObjectKey, String uploadId, int partNumber) {
        // finalObjectKey ends with "/{filename}" — strip the filename to get the directory
        String dir = finalObjectKey.substring(0, finalObjectKey.lastIndexOf('/') + 1);
        return dir + ".chunks/" + uploadId + "/part_" + partNumber;
    }

    private String generatePresignedPutUrl(String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.PUT)
                            .bucket(minioProperties.getBucket())
                            .object(objectKey)
                            .expiry(minioProperties.getPresignExpirySeconds(), TimeUnit.SECONDS)
                            .build()
            );
        } catch (Exception e) {
            throw new AppException("Failed to generate presigned URL: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Best-effort removal of temporary chunk objects.
     * Errors are logged but do not fail the overall operation.
     */
    private void removeChunkObjects(UploadSession session, List<VideoChunk> chunks) {
        List<DeleteObject> toDelete = chunks.stream()
                .map(c -> new DeleteObject(
                        buildChunkKey(session.getObjectKey(), session.getUploadId(), c.getPartNumber())))
                .collect(Collectors.toList());

        if (toDelete.isEmpty()) return;

        try {
            Iterable<Result<io.minio.messages.DeleteError>> results = minioClient.removeObjects(
                    RemoveObjectsArgs.builder()
                            .bucket(session.getBucket())
                            .objects(toDelete)
                            .build()
            );
            for (Result<io.minio.messages.DeleteError> result : results) {
                try {
                    io.minio.messages.DeleteError err = result.get();
                    log.warn("Failed to delete chunk object {}: {}", err.objectName(), err.message());
                } catch (Exception e) {
                    log.warn("Error processing chunk deletion result: {}", e.getMessage());
                }
            }
        } catch (Exception e) {
            log.warn("Could not remove chunk objects for upload {}: {}", session.getUploadId(), e.getMessage());
        }
    }

    private String sanitize(String filename) {
        return filename.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
