package dev.syncbyte.module.media.entity;

import dev.syncbyte.module.media.enums.ChunkStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "video_chunks",
        indexes = {
                @Index(name = "idx_video_chunks_upload_id", columnList = "upload_id"),
                @Index(name = "idx_video_chunks_upload_id_part", columnList = "upload_id, part_number", unique = true)
        }
)
public class VideoChunk {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "upload_id", nullable = false)
    private String uploadId;

    @Column(name = "part_number", nullable = false)
    private int partNumber;

    /** ETag returned by MinIO after the part is uploaded — populated via chunk-ack. */
    @Column(name = "etag")
    private String etag;

    @Column(name = "size", nullable = false)
    private long size;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ChunkStatus status;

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
