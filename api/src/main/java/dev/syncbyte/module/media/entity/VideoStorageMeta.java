package dev.syncbyte.module.media.entity;

import dev.syncbyte.module.media.enums.StorageTier;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

/**
 * Tracks the storage tier and access pattern of a lesson's HLS content.
 *
 * <ul>
 *   <li>HOT  — segments live on local SSD, served directly.</li>
 *   <li>COLD — segments are in MinIO; served via redirect. Promotion copies them back.</li>
 * </ul>
 *
 * <p>{@code lastAccessed} is updated on every master manifest request and drives
 * the LRU demotion scheduler.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "video_storage_meta", indexes = {
        @Index(name = "idx_vsm_lesson_id", columnList = "lesson_id", unique = true),
        @Index(name = "idx_vsm_tier_last_accessed", columnList = "tier, last_accessed")
})
public class VideoStorageMeta {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "lesson_id", nullable = false, unique = true)
    private UUID lessonId;

    /** Path of the HLS content in MinIO, e.g. {@code courses/{c}/lessons/{l}/hls}. */
    @Column(name = "hls_base_key", nullable = false)
    private String hlsBaseKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "tier", nullable = false)
    private StorageTier tier;

    /** Total bytes occupied on hot SSD. 0 when tier is COLD. */
    @Column(name = "hot_size_bytes", nullable = false)
    private long hotSizeBytes;

    /** Set to true while async promotion from cold to hot is in progress. */
    @Column(name = "promotion_pending", nullable = false)
    private boolean promotionPending;

    /** Last time a playback session requested the master manifest for this lesson. */
    @Column(name = "last_accessed")
    private Instant lastAccessed;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        createdAt = Instant.now();
        updatedAt = Instant.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
