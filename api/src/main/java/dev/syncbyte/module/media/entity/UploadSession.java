package dev.syncbyte.module.media.entity;

import dev.syncbyte.common.enums.UploadStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "upload_sessions")
public class UploadSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "upload_id", nullable = false, unique = true)
    private String uploadId;

    /** The lesson this upload is associated with. */
    @Column(name = "lesson_id", nullable = false)
    private UUID lessonId;

    @Column(name = "object_key", nullable = false)
    private String objectKey;

    @Column(name = "bucket", nullable = false)
    private String bucket;

    @Column(name = "filename", nullable = false)
    private String filename;

    /** MIME type string, e.g. "video/mp4". */
    @Column(name = "content_type", nullable = false)
    private String contentType;

    @Column(name = "total_size", nullable = false)
    private long totalSize;

    @Column(name = "part_size", nullable = false)
    private long partSize;

    @Column(name = "total_parts", nullable = false)
    private long totalParts;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private UploadStatus status;

    /** Optional SHA-256 hex checksum supplied by the client at initiation. */
    @Column(name = "checksum")
    private String checksum;

    /** Session expires 24 hours after creation; cleaned up by UploadSessionCleanupJob. */
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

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
