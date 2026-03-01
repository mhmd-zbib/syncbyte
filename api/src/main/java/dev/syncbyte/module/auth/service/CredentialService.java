package dev.syncbyte.module.auth.service;

import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.module.auth.dto.CreateCredentialInput;
import dev.syncbyte.module.auth.entity.Credential;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.auth.repository.CredentialRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Log4j2
public class CredentialService {

    private final CredentialRepository credentialRepository;
    private final PasswordEncoder passwordEncoder;

    private static final int MAX_LOGIN_ATTEMPTS = 5;

    @Transactional
    public void createCredential(CreateCredentialInput input) {
        String hashedPassword = passwordEncoder.encode(input.password());

        Credential credential = Credential.builder()
                .user(input.user())
                .password(hashedPassword)
                .failedLoginAttempts(0)
                .isEmailVerified(false)
                .isLocked(false)
                .build();

        credentialRepository.save(credential);
        log.info("Created credentials for user ID: {}", input.user().getId());
    }

    @Transactional
    public Credential validatePassword(User user, String rawPassword) {
        Credential credential = credentialRepository.findByUser(user)
                .orElseThrow(() -> new AppException("Invalid credentials", HttpStatus.UNAUTHORIZED));

        if (credential.isLocked()) {
            log.warn("Login attempt on locked account for user: {}", user.getEmail());
            throw new AppException("Account is locked due to too many failed login attempts. Please contact support.", HttpStatus.FORBIDDEN);
        }

        if (!passwordEncoder.matches(rawPassword, credential.getPassword())) {
            handleFailedLogin(credential, user.getEmail());
            throw new AppException("Invalid credentials", HttpStatus.UNAUTHORIZED);
        }

        if (credential.getFailedLoginAttempts() > 0) {
            credential.setFailedLoginAttempts(0);
            credentialRepository.save(credential);
            log.info("Reset failed login attempts for user: {}", user.getEmail());
        }

        log.info("Successful password validation for user: {}", user.getEmail());
        return credential;
    }

    private void handleFailedLogin(Credential credential, String email) {
        int attempts = credential.getFailedLoginAttempts() + 1;
        credential.setFailedLoginAttempts(attempts);

        if (attempts >= MAX_LOGIN_ATTEMPTS) {
            credential.setLocked(true);
            log.warn("Account locked due to {} failed login attempts for user: {}", attempts, email);
        } else {
            log.warn("Failed login attempt {} of {} for user: {}", attempts, MAX_LOGIN_ATTEMPTS, email);
        }

        credentialRepository.save(credential);
    }

    @Transactional
    public void updatePassword(User user, String newPassword) {
        Credential credential = credentialRepository.findByUser(user)
                .orElseThrow(() -> new AppException("Credential not found", HttpStatus.NOT_FOUND));

        String hashedPassword = passwordEncoder.encode(newPassword);
        credential.setPassword(hashedPassword);
        credential.setFailedLoginAttempts(0);
        credential.setLocked(false);

        credentialRepository.save(credential);
        log.info("Password updated for user: {}", user.getEmail());
    }
}
