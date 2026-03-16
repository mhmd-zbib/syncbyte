package dev.syncbyte.module.media.repository;

import dev.syncbyte.module.media.entity.TranscodeJob;
import dev.syncbyte.module.media.enums.TranscodeJobStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface TranscodeJobRepository extends JpaRepository<TranscodeJob, UUID> {

    boolean existsByLessonIdAndStatusIn(UUID lessonId, List<TranscodeJobStatus> statuses);

    List<TranscodeJob> findByStatusOrderByCreatedAtAsc(TranscodeJobStatus status, Pageable pageable);

    /** Jobs stuck in PROCESSING whose worker likely crashed. */
    @Query("SELECT j FROM TranscodeJob j WHERE j.status = 'PROCESSING' AND j.startedAt < :cutoff")
    List<TranscodeJob> findStalledJobs(@Param("cutoff") Instant cutoff);

    /** FAILED jobs that still have remaining attempts. */
    @Query("SELECT j FROM TranscodeJob j WHERE j.status = 'FAILED' AND j.attemptCount < j.maxAttempts")
    List<TranscodeJob> findRetryableJobs();
}
