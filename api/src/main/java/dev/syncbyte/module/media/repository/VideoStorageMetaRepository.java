package dev.syncbyte.module.media.repository;

import dev.syncbyte.module.media.entity.VideoStorageMeta;
import dev.syncbyte.module.media.enums.StorageTier;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VideoStorageMetaRepository extends JpaRepository<VideoStorageMeta, UUID> {

    Optional<VideoStorageMeta> findByLessonId(UUID lessonId);

    /** HOT videos not accessed since the given cutoff — LRU demotion candidates. */
    List<VideoStorageMeta> findByTierAndLastAccessedBeforeOrderByLastAccessedAsc(
            StorageTier tier, Instant cutoff);

    /** HOT videos sorted oldest-first (for time-based demotion under disk pressure). */
    List<VideoStorageMeta> findByTierOrderByLastAccessedAsc(StorageTier tier, Pageable pageable);

    /** HOT videos sorted largest-first (for size-based demotion under critical disk pressure). */
    List<VideoStorageMeta> findByTierOrderByHotSizeBytesDesc(StorageTier tier, Pageable pageable);

    @Query("SELECT COALESCE(SUM(m.hotSizeBytes), 0) FROM VideoStorageMeta m WHERE m.tier = :tier")
    long sumHotSizeBytes(@Param("tier") StorageTier tier);
}
