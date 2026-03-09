package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;
import jakarta.validation.constraints.Size;

public record CourseUpdateRequest(
        @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
        String title,

        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,

        CourseLevel level,

        String category,

        String language,

        String thumbnailUrl,

        Integer durationMinutes
) {}
