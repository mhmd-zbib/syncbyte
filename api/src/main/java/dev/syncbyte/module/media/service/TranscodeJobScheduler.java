package dev.syncbyte.module.media.service;

import dev.syncbyte.module.media.entity.TranscodeJob;
import dev.syncbyte.module.media.enums.TranscodeJobStatus;
import dev.syncbyte.module.media.repository.TranscodeJobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/**
 * DB-backed job scheduler for the transcoding pipeline.
 *
 * <p>Runs every 30 seconds and performs three actions in order:
 * <ol>
 *   <li><b>Stall detection</b> — re-queues PROCESSING jobs whose worker went silent
 *       (JVM crash, OOM, etc.) for more than {@value #STALL_MINUTES} minutes.</li>
 *   <li><b>Retry scheduling</b> — re-queues FAILED jobs that still have remaining attempts.</li>
 *   <li><b>Dispatch</b> — atomically claims QUEUED jobs and submits them to
 *       {@link TranscodeService#processJob(java.util.UUID)} via the async thread pool.</li>
 * </ol>
 *
 * <p>Each action runs in its own transaction to keep lock scope tight.
 * The {@code @Version} field on {@link TranscodeJob} prevents double-dispatch in case
 * two scheduler threads ever race (e.g. during rolling restarts).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class TranscodeJobScheduler {

    /** Jobs stuck in PROCESSING longer than this are assumed to have lost their worker. */
    private static final int STALL_MINUTES = 30;

    /** Max jobs to dispatch per tick — bounded by the transcodeExecutor queue capacity. */
    private static final int DISPATCH_BATCH = 5;

    private final TranscodeJobRepository jobRepository;
    private final TranscodeService transcodeService;

    @Scheduled(fixedDelay = 30_000, initialDelay = 15_000)
    public void tick() {
        requeueStalledJobs();
        requeueFailedJobs();
        dispatchQueuedJobs();
    }

    // -----------------------------------------------------------------------
    // Stall detection
    // -----------------------------------------------------------------------

    @Transactional
    void requeueStalledJobs() {
        Instant cutoff = Instant.now().minus(Duration.ofMinutes(STALL_MINUTES));
        List<TranscodeJob> stalled = jobRepository.findStalledJobs(cutoff);
        if (stalled.isEmpty()) return;

        log.warn("Re-queuing {} stalled transcode job(s)", stalled.size());
        for (TranscodeJob job : stalled) {
            log.warn("  Stalled job {} for lesson {} (started {})",
                    job.getId(), job.getLessonId(), job.getStartedAt());
            job.setStatus(TranscodeJobStatus.QUEUED);
            job.setStartedAt(null);
            jobRepository.save(job);
        }
    }

    // -----------------------------------------------------------------------
    // Retry scheduling
    // -----------------------------------------------------------------------

    @Transactional
    void requeueFailedJobs() {
        List<TranscodeJob> retryable = jobRepository.findRetryableJobs();
        if (retryable.isEmpty()) return;

        log.info("Re-queuing {} retryable transcode job(s)", retryable.size());
        for (TranscodeJob job : retryable) {
            log.info("  Retry job {} for lesson {} (attempt {}/{})",
                    job.getId(), job.getLessonId(), job.getAttemptCount(), job.getMaxAttempts());
            job.setStatus(TranscodeJobStatus.QUEUED);
            jobRepository.save(job);
        }
    }

    // -----------------------------------------------------------------------
    // Dispatch
    // -----------------------------------------------------------------------

    /**
     * Atomically claims QUEUED jobs (marking them PROCESSING + incrementing attemptCount)
     * and then hands each one to the async transcodeExecutor thread pool.
     * Claiming before dispatching prevents duplicate processing even if the scheduler
     * runs again before the worker thread starts.
     */
    @Transactional
    void dispatchQueuedJobs() {
        List<TranscodeJob> queued = jobRepository.findByStatusOrderByCreatedAtAsc(
                TranscodeJobStatus.QUEUED, Pageable.ofSize(DISPATCH_BATCH));
        if (queued.isEmpty()) return;

        log.info("Dispatching {} queued transcode job(s)", queued.size());
        for (TranscodeJob job : queued) {
            job.setStatus(TranscodeJobStatus.PROCESSING);
            job.setStartedAt(Instant.now());
            job.setAttemptCount(job.getAttemptCount() + 1);
            jobRepository.save(job);
            // processJob is @Async — submits to transcodeExecutor and returns immediately
            transcodeService.processJob(job.getId());
            log.info("  Dispatched job {} for lesson {} (attempt {})",
                    job.getId(), job.getLessonId(), job.getAttemptCount());
        }
    }
}
