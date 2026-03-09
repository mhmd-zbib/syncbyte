package dev.syncbyte.module.media.dto;

public record PresignResponse(
        String presignedUrl,
        String objectKey,
        int expiresInSeconds
) {}
