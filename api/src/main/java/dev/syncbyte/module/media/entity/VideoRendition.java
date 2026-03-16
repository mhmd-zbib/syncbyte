package dev.syncbyte.module.media.entity;

import dev.syncbyte.module.media.enums.RenditionStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;


@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "video_renditions", indexes = {
        @Index(name = "idx_video_renditions_lesson_id", columnList = "lesson_id"),
        @Index(name = "idx_video_renditions_lesson_quality", columnList = "lesson_id, quality", unique = true)
})
public class VideoRendition {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "lesson_id", nullable = false)
    private UUID lessonId;


    @Column(name = "quality", nullable = false, length = 10)
    private String quality;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private RenditionStatus status;


    @Column(name = "manifest_key")
    private String manifestKey;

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
