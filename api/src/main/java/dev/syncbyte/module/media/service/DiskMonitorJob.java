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


    private void demoteLargestFirst() {
        List<VideoStorageMeta> candidates = storageMetaRepo
                .findByTierOrderByHotSizeBytesDesc(StorageTier.HOT, Pageable.ofSize(DEMOTION_BATCH));
        demoteBatch(candidates, "largest");
    }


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
