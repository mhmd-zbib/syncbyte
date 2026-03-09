package dev.syncbyte.module.course.repository;

import dev.syncbyte.module.course.entity.Course;
import dev.syncbyte.module.course.enums.CourseLevel;
import dev.syncbyte.module.course.enums.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CourseRepository extends JpaRepository<Course, UUID> {

    @Query("SELECT c FROM Course c JOIN FETCH c.content cont JOIN FETCH cont.user u LEFT JOIN FETCH u.profile WHERE c.id = :id")
    Optional<Course> findByIdWithContent(@Param("id") UUID id);

    @Query("SELECT c FROM Course c JOIN FETCH c.content cont JOIN FETCH cont.user u LEFT JOIN FETCH u.profile WHERE c.slug = :slug AND c.status = :status")
    Optional<Course> findBySlugAndStatus(@Param("slug") String slug, @Param("status") CourseStatus status);

    @Query("""
            SELECT c FROM Course c
            JOIN FETCH c.content cont
            JOIN FETCH cont.user u
            LEFT JOIN FETCH u.profile
            WHERE cont.user.id = :userId
            ORDER BY c.updatedAt DESC
            """)
    List<Course> findByContentUserId(@Param("userId") UUID userId);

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

    /**
     * Finds course suggestions based on search query
     * Results are ordered by relevance (title match priority), then by popularity (enrolled count)
     * Limits to top 10 suggestions for autocomplete performance
     */
    @Query(value = """
            SELECT c FROM Course c
            WHERE c.status = :status
            AND LOWER(c.title) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%'))
            ORDER BY
                CASE
                    WHEN LOWER(c.title) LIKE LOWER(CONCAT(CAST(:search AS String), '%')) THEN 0
                    ELSE 1
                END ASC,
                c.enrolledCount DESC,
                c.averageRating DESC
            LIMIT 10
            """)
    List<Course> findSuggestions(
            @Param("status") CourseStatus status,
            @Param("search") String search
    );
}
