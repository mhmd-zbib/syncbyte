package dev.syncbyte.module.media.enums;

public enum TranscodeJobStatus {
    QUEUED,
    PROCESSING,
    COMPLETED,
    FAILED,              // will be retried by the scheduler
    PERMANENTLY_FAILED   // max attempts reached — lesson is marked FAILED
}
