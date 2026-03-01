package dev.syncbyte.module.auth.service;

import dev.syncbyte.module.auth.enums.ActivityStatus;
import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.module.auth.dto.CreateUserInput;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.auth.repository.UserRepository;
import dev.syncbyte.module.profile.service.ProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Log4j2
public class UserService {

    private final UserRepository userRepository;
    private final ProfileService profileService;

    @Transactional
    public User createUser(CreateUserInput input) {
        if (userRepository.existsByEmail(input.email())) {
            log.warn("Attempt to create user with existing email: {}", input.email());
            throw new AppException("Email already registered", HttpStatus.CONFLICT);
        }

        User user = User.builder()
                .email(input.email().toLowerCase())
                .role(input.role())
                .status(ActivityStatus.ACTIVE)
                .build();

        return userRepository.save(user);
    }

    public void updateUser(User user) {
        boolean userExist = userRepository.existsById(user.getId());
        if (!userExist) {
            log.warn("Attempt to update non-existent user with ID: {}", user.getId());
            throw new AppException("User not found", HttpStatus.NOT_FOUND);
        }

        userRepository.save(user);
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
    }

    public User findById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
    }

    public void validateUserIsActive(User user) {
        if (user.getStatus() != ActivityStatus.ACTIVE) {
            log.warn("Inactive user attempted action: {}", user.getEmail());
            throw new AppException("User account is not active", HttpStatus.FORBIDDEN);
        }
    }

    public List<User> findAllByIds(List<UUID> ids) {
        return userRepository.findAllById(ids);
    }
}
