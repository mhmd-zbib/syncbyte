package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.enums.CourseStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CourseCreateResponse {
    private String id;
    private String title;
    private String description;
    private String slug;
    private CourseStatus status;
    private CourseLevel level;
    private String category;
    private String language;
    private String thumbnailUrl;
    private int durationMinutes;
    private CourseInstructorListResponse instructor;
    private LocalDateTime createdAt;
}

