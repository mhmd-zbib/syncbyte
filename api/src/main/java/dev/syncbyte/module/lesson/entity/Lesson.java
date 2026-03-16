package dev.syncbyte.module.lesson.entity;

import dev.syncbyte.common.entity.BaseEntity;
import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.lesson.enums.LessonStatus;
import dev.syncbyte.module.lesson.enums.VideoStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "lessons", indexes = {
        @Index(name = "idx_lessons_course_id", columnList = "course_id"),
        @Index(name = "idx_lessons_position", columnList = "course_id, position")
})
@Getter
@Setter
public class Lesson extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private int position;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LessonStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VideoStatus videoStatus;

    private String videoKey;

    private String hlsKey;

    private int durationSeconds;
}
