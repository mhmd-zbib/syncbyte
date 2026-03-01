package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;

public record CourseFilterRequest(
        String search,
        CourseLevel level,
        String category,
        String language
) {}
