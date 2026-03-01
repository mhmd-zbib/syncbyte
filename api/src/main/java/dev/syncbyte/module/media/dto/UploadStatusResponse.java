package dev.syncbyte.module.media.dto;

import dev.syncbyte.common.enums.ContentType;
import dev.syncbyte.common.enums.UploadStatus;

public record UploadStatusResponse(
        String uploadId,
        String objectKey,
        String filename,
        ContentType contentType,
        long totalSize,
        long partSize,
        long totalParts,
        UploadStatus status
) {
}
