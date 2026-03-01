package dev.syncbyte.module.content.repository;

import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ContentRepository extends JpaRepository<Content, UUID> {
    Optional<Content> findByUser(User user);
}

