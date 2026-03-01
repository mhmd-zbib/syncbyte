package dev.syncbyte.module.course.dto;

import dev.syncbyte.module.course.enums.CourseLevel;

import java.time.LocalDateTime;

public class CourseGridResponse {
    private String id;
    private String title;
    private String description;
    private String thumbnailUrl;
    private CourseLevel level;
    private CourseInstructorListResponse instructor;
    private int durationMinutes;
    private int lessonCount;
    private int enrolledCount;
    private double ratingCount;
    private double averageRating;
    private String slug;
    private LocalDateTime updatedAt;
}
