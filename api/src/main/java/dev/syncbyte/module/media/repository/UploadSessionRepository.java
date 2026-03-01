package dev.syncbyte.module.media.repository;

import dev.syncbyte.module.media.entity.UploadSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UploadSessionRepository extends JpaRepository<UploadSession, UUID> {

    Optional<UploadSession> findByUploadId(String uploadId);
}
