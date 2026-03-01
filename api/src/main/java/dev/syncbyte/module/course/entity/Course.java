package dev.syncbyte.module.course.entity;

import dev.syncbyte.common.entity.BaseEntity;
import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.enums.CourseStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "courses", indexes = {
        @Index(name = "idx_courses_status", columnList = "status"),
        @Index(name = "idx_courses_level", columnList = "level"),
        @Index(name = "idx_courses_category", columnList = "category"),
        @Index(name = "idx_courses_slug", columnList = "slug", unique = true)
})
@Getter
@Setter
public class Course extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "content_id", nullable = false)
    private Content content;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, unique = true)
    private String slug;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CourseStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CourseLevel level;

    private String thumbnailUrl;

    private String category;

    private String language;

    private int durationMinutes;

    private int enrolledCount;

    private int lessonCount;

    private int ratingCount;

    private double averageRating;
}
