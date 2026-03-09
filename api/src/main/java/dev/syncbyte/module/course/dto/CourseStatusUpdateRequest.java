package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseStatus;
import jakarta.validation.constraints.NotNull;

public record CourseStatusUpdateRequest(
        @NotNull(message = "Status is required")
        CourseStatus status
) {}
