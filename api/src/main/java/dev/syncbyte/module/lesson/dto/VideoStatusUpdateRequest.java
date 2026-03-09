package dev.syncbyte.module.lesson.dto;

import dev.syncbyte.module.lesson.enums.VideoStatus;
import jakarta.validation.constraints.NotNull;

public record VideoStatusUpdateRequest(
        @NotNull(message = "Video status is required")
        VideoStatus status
) {}
