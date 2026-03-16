package dev.syncbyte.module.media.repository;

import dev.syncbyte.common.enums.UploadStatus;
import dev.syncbyte.module.media.entity.UploadSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UploadSessionRepository extends JpaRepository<UploadSession, UUID> {

    Optional<UploadSession> findByUploadId(String uploadId);

    @Query("SELECT s FROM UploadSession s WHERE s.expiresAt < :now AND s.status NOT IN :terminalStatuses")
    List<UploadSession> findExpiredSessions(
            @Param("now") Instant now,
            @Param("terminalStatuses") List<UploadStatus> terminalStatuses
    );
}
