package dev.syncbyte.module.media.service;

import dev.syncbyte.common.enums.UploadStatus;
import dev.syncbyte.module.media.entity.UploadSession;
import dev.syncbyte.module.media.repository.UploadSessionRepository;
import dev.syncbyte.module.media.repository.VideoChunkRepository;
import io.minio.MinioClient;
import io.minio.RemoveObjectsArgs;
import io.minio.messages.DeleteObject;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class UploadSessionCleanupJob {

    private static final List<UploadStatus> TERMINAL_STATUSES =
            List.of(UploadStatus.COMPLETED, UploadStatus.ABORTED, UploadStatus.FAILED);

    private final UploadSessionRepository uploadSessionRepository;
    private final VideoChunkRepository videoChunkRepository;
    private final MinioClient minioClient;

    /**
     * Runs every hour. Finds upload sessions that have passed their 24-hour expiry
     * and are not in a terminal state, then cleans up their MinIO chunk objects and DB records.
     */
    @Scheduled(fixedDelay = 3_600_000)
    @Transactional
    public void cleanExpiredSessions() {
        List<UploadSession> expired = uploadSessionRepository
                .findExpiredSessions(Instant.now(), TERMINAL_STATUSES);

        if (expired.isEmpty()) return;

        log.info("Cleaning {} expired upload session(s)", expired.size());

        for (UploadSession session : expired) {
            try {
                deleteChunkObjects(session);
                videoChunkRepository.deleteByUploadId(session.getUploadId());
                session.setStatus(UploadStatus.ABORTED);
                uploadSessionRepository.save(session);
                log.debug("Cleaned expired session {}", session.getUploadId());
            } catch (Exception e) {
                log.warn("Failed to clean session {}: {}", session.getUploadId(), e.getMessage());
            }
        }
    }

    private void deleteChunkObjects(UploadSession session) {
        List<DeleteObject> toDelete = videoChunkRepository
                .findByUploadIdOrderByPartNumberAsc(session.getUploadId())
                .stream()
                .map(chunk -> {
                    String dir = session.getObjectKey()
                            .substring(0, session.getObjectKey().lastIndexOf('/') + 1);
                    String key = dir + ".chunks/" + session.getUploadId() + "/part_" + chunk.getPartNumber();
                    return new DeleteObject(key);
                })
                .collect(Collectors.toList());

        if (toDelete.isEmpty()) return;

        try {
            minioClient.removeObjects(
                    RemoveObjectsArgs.builder()
                            .bucket(session.getBucket())
                            .objects(toDelete)
                            .build()
            ).forEach(result -> {
                try { result.get(); } catch (Exception ignored) {}
            });
        } catch (Exception e) {
            log.warn("Could not delete MinIO chunks for expired session {}: {}",
                    session.getUploadId(), e.getMessage());
        }
    }
}
