package dev.syncbyte.module.media.entity;

import dev.syncbyte.module.media.enums.TranscodeJobStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

/**
 * Persistent job queue record for video transcoding.
 *
 * <p>State machine:
 * <pre>
 *   QUEUED → PROCESSING → COMPLETED
 *                      └→ FAILED (attemptCount < maxAttempts → scheduler re-queues)
 *                      └→ PERMANENTLY_FAILED (attemptCount >= maxAttempts)
 * </pre>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "transcode_jobs", indexes = {
        @Index(name = "idx_transcode_jobs_lesson_id", columnList = "lesson_id"),
        @Index(name = "idx_transcode_jobs_status", columnList = "status")
})
public class TranscodeJob {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "lesson_id", nullable = false)
    private UUID lessonId;

    @Column(name = "course_id", nullable = false)
    private UUID courseId;

    @Column(name = "raw_object_key", nullable = false)
    private String rawObjectKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private TranscodeJobStatus status;

    /** Number of times a worker has claimed and attempted this job. */
    @Column(name = "attempt_count", nullable = false)
    private int attemptCount;

    /** Maximum allowed attempts before the job is permanently failed. */
    @Column(name = "max_attempts", nullable = false)
    private int maxAttempts;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    /** Timestamp when the current (or last) worker claimed the job. Used for stall detection. */
    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    /** Optimistic lock — prevents double-claim race conditions. */
    @Version
    private Long version;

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
