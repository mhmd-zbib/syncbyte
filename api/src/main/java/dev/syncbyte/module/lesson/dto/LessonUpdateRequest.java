package dev.syncbyte.module.lesson.dto;

import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record LessonUpdateRequest(
        @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
        String title,

        @Size(max = 2000, message = "Description cannot exceed 2000 characters")
        String description,

        @Positive(message = "Position must be a positive number")
        Integer position
) {}
