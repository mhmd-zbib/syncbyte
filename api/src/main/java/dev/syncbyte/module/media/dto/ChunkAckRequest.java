package dev.syncbyte.module.media.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record ChunkAckRequest(
        @NotBlank(message = "Upload ID is required")
        String uploadId,

        @Positive(message = "Part number must be positive")
        int partNumber,

        @NotBlank(message = "ETag is required")
        String etag
) {
}
