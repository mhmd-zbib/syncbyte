package dev.syncbyte.module.media.repository;

import dev.syncbyte.module.media.entity.VideoChunk;
import dev.syncbyte.module.media.enums.ChunkStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VideoChunkRepository extends JpaRepository<VideoChunk, UUID> {

    Optional<VideoChunk> findByUploadIdAndPartNumber(String uploadId, int partNumber);

    List<VideoChunk> findByUploadIdOrderByPartNumberAsc(String uploadId);

    int countByUploadIdAndStatus(String uploadId, ChunkStatus status);

    @Modifying
    @Query("DELETE FROM VideoChunk c WHERE c.uploadId = :uploadId")
    void deleteByUploadId(@Param("uploadId") String uploadId);
}
