package dev.syncbyte.module.media.dto;

public record StartMultipartResponse(
        String uploadId,
        String objectKey,
        long partSize,
        long totalParts
) {
}
