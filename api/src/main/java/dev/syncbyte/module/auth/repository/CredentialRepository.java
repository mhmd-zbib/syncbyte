package dev.syncbyte.module.auth.repository;

import dev.syncbyte.module.auth.entity.Credential;
import dev.syncbyte.module.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CredentialRepository extends JpaRepository<Credential, UUID> {
    Optional<Credential> findByUser(User user);
}
