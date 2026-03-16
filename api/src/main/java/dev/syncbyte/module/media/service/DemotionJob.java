package dev.syncbyte.module.media.service;

import dev.syncbyte.config.StorageProperties;
import dev.syncbyte.module.media.entity.VideoStorageMeta;
import dev.syncbyte.module.media.enums.StorageTier;
import dev.syncbyte.module.media.repository.VideoStorageMetaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Scheduled job that moves HLS content for idle videos from hot (SSD) to cold (MinIO)
 * based on {@code storage.demotion-days}.
 *
 * <p>Demotion simply removes the local SSD files — the MinIO copy is the source of truth
 * and was never touched. No data is lost; promotion can restore the files on demand.
 *
 * <p>Runs hourly at a fixed delay so it can never overlap with itself.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DemotionJob {

    private final VideoStorageMetaRepository storageMetaRepo;
    private final HotStorageService hotStorage;
    private final StorageProperties storageProperties;

    @Scheduled(fixedDelay = 3_600_000, initialDelay = 120_000)
    @Transactional
    public void demoteIdleVideos() {
        Instant cutoff = Instant.now().minus(storageProperties.getDemotionDays(), ChronoUnit.DAYS);

        List<VideoStorageMeta> candidates = storageMetaRepo
                .findByTierAndLastAccessedBeforeOrderByLastAccessedAsc(StorageTier.HOT, cutoff);

        if (candidates.isEmpty()) return;

        log.info("Demoting {} idle video(s) (last accessed before {})", candidates.size(), cutoff);

        for (VideoStorageMeta meta : candidates) {
            demote(meta);
        }
    }

    /** Removes hot files for a lesson and marks the metadata as COLD. */
    public void demote(VideoStorageMeta meta) {
        long freed = hotStorage.delete(meta.getLessonId());
        meta.setTier(StorageTier.COLD);
        meta.setHotSizeBytes(0);
        storageMetaRepo.save(meta);
        log.info("Demoted lesson {} — freed {} bytes", meta.getLessonId(), freed);
    }
}
