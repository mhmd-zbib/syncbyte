package dev.syncbyte.module.lesson.repository;

import dev.syncbyte.module.lesson.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LessonRepository extends JpaRepository<Lesson, UUID> {

    @Query("SELECT l FROM Lesson l JOIN FETCH l.course WHERE l.course.id = :courseId ORDER BY l.position ASC")
    List<Lesson> findByCourseIdOrderByPositionAsc(@Param("courseId") UUID courseId);

    @Query("SELECT l FROM Lesson l JOIN FETCH l.course c JOIN FETCH c.content WHERE l.id = :id")
    Optional<Lesson> findByIdWithCourse(@Param("id") UUID id);
}
