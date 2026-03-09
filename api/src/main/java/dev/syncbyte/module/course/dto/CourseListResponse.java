package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.enums.CourseStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CourseListResponse {
    private String id;
    private String title;
    private CourseStatus status;
    private String description;
    private String thumbnailUrl;
    private CourseLevel level;
    private String category;
    private String language;
    private CourseInstructorListResponse instructor;
    private int durationMinutes;
    private int lessonCount;
    private int enrolledCount;
    private int ratingCount;
    private double averageRating;
    private String slug;
    private LocalDateTime updatedAt;
}
