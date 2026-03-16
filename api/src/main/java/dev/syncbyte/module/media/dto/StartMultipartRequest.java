package dev.syncbyte.module.media.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.UUID;

public record StartMultipartRequest(
        @NotNull(message = "Lesson ID is required")
        UUID lessonId,

        @NotBlank(message = "Filename is required")
        String filename,

        @NotBlank(message = "Content type is required")
        String contentType,

        @Positive(message = "File size must be positive")
        long size,

        /** Optional SHA-256 hex checksum for upload integrity verification. */
        String checksum
) {
}
