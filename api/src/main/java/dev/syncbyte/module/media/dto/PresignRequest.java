package dev.syncbyte.module.media.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record PresignRequest(
        @NotNull(message = "Lesson ID is required")
        UUID lessonId,

        @NotBlank(message = "Filename is required")
        String filename,

        @NotBlank(message = "Content type is required")
        String contentType
) {}
