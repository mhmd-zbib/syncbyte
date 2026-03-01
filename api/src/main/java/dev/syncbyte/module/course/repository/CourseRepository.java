package dev.syncbyte.module.course.repository;

import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.enums.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface CourseRepository extends JpaRepository<Course, UUID> {

    @Query(value = """
            SELECT c FROM Course c
            JOIN FETCH c.content cont
            JOIN FETCH cont.user u
            LEFT JOIN FETCH u.profile
            WHERE c.status = :status
            AND (:level IS NULL OR c.level = :level)
            AND (:category IS NULL OR LOWER(c.category) = LOWER(CAST(:category AS String)))
            AND (:language IS NULL OR LOWER(c.language) = LOWER(CAST(:language AS String)))
            AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%')))
            """,
            countQuery = """
                    SELECT COUNT(c) FROM Course c
                    WHERE c.status = :status
                    AND (:level IS NULL OR c.level = :level)
                    AND (:category IS NULL OR LOWER(c.category) = LOWER(CAST(:category AS String)))
                    AND (:language IS NULL OR LOWER(c.language) = LOWER(CAST(:language AS String)))
                    AND (:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%')))
                    """)
    Page<Course> findCourses(
            @Param("status") CourseStatus status,
            @Param("level") CourseLevel level,
            @Param("category") String category,
            @Param("language") String language,
            @Param("search") String search,
            Pageable pageable
    );
}
