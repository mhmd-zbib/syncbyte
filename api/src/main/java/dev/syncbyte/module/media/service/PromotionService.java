package dev.syncbyte.module.media.service;

import dev.syncbyte.config.MinioProperties;
import dev.syncbyte.module.media.entity.VideoStorageMeta;
import dev.syncbyte.module.media.enums.StorageTier;
import dev.syncbyte.module.media.repository.VideoStorageMetaRepository;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.Result;
import io.minio.messages.Item;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.UUID;


@Slf4j
@Service
@RequiredArgsConstructor
public class PromotionService {

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;
    private final HotStorageService hotStorage;
    private final VideoStorageMetaRepository storageMetaRepo;


    public void promoteIfNeeded(UUID lessonId) {
        storageMetaRepo.findByLessonId(lessonId).ifPresent(meta -> {
            if (meta.getTier() == StorageTier.HOT) return;
            if (meta.isPromotionPending()) return;
            meta.setPromotionPending(true);
            storageMetaRepo.save(meta);
            doPromote(meta.getId(), lessonId, meta.getHlsBaseKey());
        });
    }

    @Async("promotionExecutor")
    void doPromote(UUID metaId, UUID lessonId, String hlsBase) {
        log.info("Promoting lesson {} from cold to hot (hlsBase={})", lessonId, hlsBase);
        try {
            Iterable<Result<Item>> objects = minioClient.listObjects(
                    io.minio.ListObjectsArgs.builder()
                            .bucket(minioProperties.getBucket())
                            .prefix(hlsBase + "/")
                            .recursive(true)
                            .build()
            );

            for (Result<Item> result : objects) {
                Item item = result.get();
                if (item.isDir()) continue;

                String objectKey = item.objectName();
                String relPath = objectKey.substring((hlsBase + "/").length());

                try (InputStream is = minioClient.getObject(
                        GetObjectArgs.builder()
                                .bucket(minioProperties.getBucket())
                                .object(objectKey)
                                .build())) {
                    hotStorage.writeStream(lessonId, relPath, is, item.size());
                }
            }

            long hotSize = hotStorage.measureSize(lessonId);

            storageMetaRepo.findById(metaId).ifPresent(meta -> {
                meta.setTier(StorageTier.HOT);
                meta.setHotSizeBytes(hotSize);
                meta.setPromotionPending(false);
                storageMetaRepo.save(meta);
            });

            log.info("Promotion complete for lesson {} ({} bytes on hot)", lessonId, hotSize);

        } catch (Exception e) {
            log.error("Promotion failed for lesson {}: {}", lessonId, e.getMessage(), e);
            storageMetaRepo.findById(metaId).ifPresent(meta -> {
                meta.setPromotionPending(false);
                storageMetaRepo.save(meta);
            });
        }
    }
}
