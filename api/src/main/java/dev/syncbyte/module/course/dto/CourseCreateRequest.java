package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;
import jakarta.validation.constraints.*;

public record CourseCreateRequest(

        @NotBlank(message = "Course title is required")
        @Size(min = 3, max = 255, message = "Course title must be between 3 and 255 characters")
        String title,

        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,

        @NotNull(message = "Course level is required")
        CourseLevel level,

        @Size(max = 100, message = "Category cannot exceed 100 characters")
        String category,

        @Size(max = 50, message = "Language cannot exceed 50 characters")
        String language,

        @PositiveOrZero(message = "Duration must be non-negative")
        int durationMinutes,

        @Size(max = 500, message = "Thumbnail URL cannot exceed 500 characters")
        @Pattern(regexp = "^(https?://)?.*", message = "Invalid thumbnail URL format")
        String thumbnailUrl

) {}
