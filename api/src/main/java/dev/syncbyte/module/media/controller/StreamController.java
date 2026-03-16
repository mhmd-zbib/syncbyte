package dev.syncbyte.module.media.controller;

import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.config.MinioProperties;
import dev.syncbyte.module.lesson.entity.Lesson;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import dev.syncbyte.module.lesson.repository.LessonRepository;
import io.minio.GetObjectArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.http.Method;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.InputStream;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/v1/stream")
@RequiredArgsConstructor
@Tag(name = "Stream", description = "HLS video streaming endpoints")
public class StreamController {

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;
    private final LessonRepository lessonRepository;

    /** Serves the HLS master manifest for a lesson. */
    @GetMapping("/{lessonId}/master.m3u8")
    @Operation(summary = "Get HLS master manifest")
    public ResponseEntity<byte[]> masterManifest(@PathVariable UUID lessonId) {
        Lesson lesson = getReadyLesson(lessonId);
        String objectKey = lesson.getHlsKey() + "/master.m3u8";
        byte[] content = fetchFromMinio(objectKey);
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "no-cache")
                .contentType(MediaType.parseMediaType("application/vnd.apple.mpegurl"))
                .body(content);
    }

    /** Serves a quality-specific HLS manifest. */
    @GetMapping("/{lessonId}/{quality}/index.m3u8")
    @Operation(summary = "Get HLS quality manifest")
    public ResponseEntity<byte[]> qualityManifest(
            @PathVariable UUID lessonId,
            @PathVariable String quality) {
        Lesson lesson = getReadyLesson(lessonId);
        String objectKey = lesson.getHlsKey() + "/" + quality + "/index.m3u8";
        byte[] content = fetchFromMinio(objectKey);
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "no-cache")
                .contentType(MediaType.parseMediaType("application/vnd.apple.mpegurl"))
                .body(content);
    }

    /** Redirects to a presigned GET URL for a TS segment. */
    @GetMapping("/{lessonId}/{quality}/{segment}")
    @Operation(summary = "Get HLS segment (redirect to storage)")
    public ResponseEntity<Void> segment(
            @PathVariable UUID lessonId,
            @PathVariable String quality,
            @PathVariable String segment) {
        Lesson lesson = getReadyLesson(lessonId);
        if (!segment.endsWith(".ts")) {
            throw new AppException("Invalid segment filename", HttpStatus.BAD_REQUEST);
        }
        String objectKey = lesson.getHlsKey() + "/" + quality + "/" + segment;
        String presignedUrl = presignGet(objectKey);
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, presignedUrl)
                .build();
    }

    private Lesson getReadyLesson(UUID lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new AppException("Lesson not found", HttpStatus.NOT_FOUND));
        if (lesson.getVideoStatus() != VideoStatus.READY) {
            throw new AppException("Video is not ready for streaming", HttpStatus.CONFLICT);
        }
        if (lesson.getHlsKey() == null) {
            throw new AppException("HLS content not found for this lesson", HttpStatus.NOT_FOUND);
        }
        return lesson;
    }

    private byte[] fetchFromMinio(String objectKey) {
        try (InputStream is = minioClient.getObject(
                GetObjectArgs.builder()
                        .bucket(minioProperties.getBucket())
                        .object(objectKey)
                        .build())) {
            return is.readAllBytes();
        } catch (Exception e) {
            throw new AppException("Failed to fetch: " + objectKey, HttpStatus.NOT_FOUND);
        }
    }

    private String presignGet(String objectKey) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .method(Method.GET)
                            .bucket(minioProperties.getBucket())
                            .object(objectKey)
                            .expiry(3600, TimeUnit.SECONDS)
                            .build()
            );
        } catch (Exception e) {
            throw new AppException("Failed to presign segment URL", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
