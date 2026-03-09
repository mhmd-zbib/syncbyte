package dev.syncbyte.module.media.dto;

import jakarta.validation.constraints.NotBlank;

public record CompleteMultipartRequest(
        @NotBlank(message = "Upload ID is required")
        String uploadId
) {
}
