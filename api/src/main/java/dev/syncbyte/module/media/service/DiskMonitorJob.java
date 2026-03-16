package dev.syncbyte.module.media.service;

import dev.syncbyte.config.StorageProperties;
import dev.syncbyte.module.media.entity.VideoStorageMeta;
import dev.syncbyte.module.media.enums.StorageTier;
import dev.syncbyte.module.media.repository.VideoStorageMetaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Monitors hot-disk utilisation every 5 minutes.
 *
 * <ul>
 *   <li>&ge; {@code diskWarningPct} (default 75 %) — WARN log; demote the LRU batch.</li>
 *   <li>&ge; {@code diskCriticalPct} (default 90 %) — ERROR log; pause new uploads;
 *       demote aggressively (largest files first).</li>
 * </ul>
 *
 * <p>Always maintains a buffer — never lets disk reach 100 %.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DiskMonitorJob {

    private static final int DEMOTION_BATCH = 10;

    private final HotStorageService hotStorage;
    private final StorageProperties storageProperties;
    private final StorageHealthService storageHealth;
    private final VideoStorageMetaRepository storageMetaRepo;
    private final DemotionJob demotionJob;

    @Scheduled(fixedDelay = 300_000, initialDelay = 60_000)
    @Transactional
    public void check() {
        int usagePct = hotStorage.getDiskUsagePct();

        if (usagePct < storageProperties.getDiskWarningPct()) {
            // All good — re-enable uploads if they were paused
            if (!storageHealth.isUploadsEnabled()) {
                storageHealth.setUploadsEnabled(true);
                log.info("Disk usage back to {} % — uploads re-enabled", usagePct);
            }
            return;
        }

        if (usagePct >= storageProperties.getDiskCriticalPct()) {
            log.error("DISK CRITICAL: hot storage at {} % — pausing uploads and demoting largest files",
                    usagePct);
            storageHealth.setUploadsEnabled(false);
            demoteLargestFirst();
        } else {
            log.warn("DISK WARNING: hot storage at {} % — demoting LRU videos", usagePct);
            demoteLruFirst();
        }
    }

    /** Demotes the largest HOT videos to recover space quickly. */
    private void demoteLargestFirst() {
        List<VideoStorageMeta> candidates = storageMetaRepo
                .findByTierOrderByHotSizeBytesDesc(StorageTier.HOT, Pageable.ofSize(DEMOTION_BATCH));
        demoteBatch(candidates, "largest");
    }

    /** Demotes the least-recently-accessed HOT videos. */
    private void demoteLruFirst() {
        List<VideoStorageMeta> candidates = storageMetaRepo
                .findByTierOrderByLastAccessedAsc(StorageTier.HOT, Pageable.ofSize(DEMOTION_BATCH));
        demoteBatch(candidates, "LRU");
    }

    private void demoteBatch(List<VideoStorageMeta> candidates, String strategy) {
        if (candidates.isEmpty()) {
            log.warn("No HOT videos available to demote (strategy={})", strategy);
            return;
        }
        log.info("Pressure demotion (strategy={}): {} candidate(s)", strategy, candidates.size());
        for (VideoStorageMeta meta : candidates) {
            demotionJob.demote(meta);
        }
    }
}
