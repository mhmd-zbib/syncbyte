package dev.syncbyte.module.media.repository;

import dev.syncbyte.module.media.entity.VideoRendition;
import dev.syncbyte.module.media.enums.RenditionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VideoRenditionRepository extends JpaRepository<VideoRendition, UUID> {

    Optional<VideoRendition> findByLessonIdAndQuality(UUID lessonId, String quality);

    List<VideoRendition> findByLessonIdOrderByQualityAsc(UUID lessonId);

    List<VideoRendition> findByLessonIdAndStatus(UUID lessonId, RenditionStatus status);

    @Modifying
    @Query("DELETE FROM VideoRendition r WHERE r.lessonId = :lessonId")
    void deleteByLessonId(@Param("lessonId") UUID lessonId);
}
