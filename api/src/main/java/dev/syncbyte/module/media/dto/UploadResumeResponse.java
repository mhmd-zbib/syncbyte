package dev.syncbyte.module.media.dto;

import dev.syncbyte.common.enums.UploadStatus;

import java.util.List;

public record UploadResumeResponse(
        String uploadId,
        String objectKey,
        String filename,
        long totalParts,
        long partSize,
        UploadStatus status,
        List<Integer> uploadedParts
) {}
