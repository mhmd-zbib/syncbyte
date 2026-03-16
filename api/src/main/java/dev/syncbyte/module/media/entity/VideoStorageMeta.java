package dev.syncbyte.module.media.entity;

import dev.syncbyte.module.media.enums.StorageTier;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;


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


    @Column(name = "hls_base_key", nullable = false)
    private String hlsBaseKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "tier", nullable = false)
    private StorageTier tier;


    @Column(name = "hot_size_bytes", nullable = false)
    private long hotSizeBytes;


    @Column(name = "promotion_pending", nullable = false)
    private boolean promotionPending;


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
