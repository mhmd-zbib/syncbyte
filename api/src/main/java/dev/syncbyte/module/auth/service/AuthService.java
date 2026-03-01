package dev.syncbyte.module.auth.service;

import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.module.auth.dto.*;
import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.auth.mapper.AuthMapper;
import dev.syncbyte.module.auth.mapper.UserMapper;
import dev.syncbyte.module.profile.dto.ProfileCreateRequest;
import dev.syncbyte.module.profile.mapper.ProfileMapper;
import dev.syncbyte.module.profile.service.ProfileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Log4j2
public class AuthService {

    private final CredentialService credentialService;
    private final UserService userService;
    private final TokenService tokenService;
    private final UserMapper userMapper;
    private final AuthMapper authMapper;
    private final ProfileService profileService;
    private final ProfileMapper profileMapper;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        log.info("Processing signup request for email: {}", request.email());
        CreateUserInput createUserInput = userMapper.toCreateUserInput(request);
        User user = userService.createUser(createUserInput);
        CreateCredentialInput createCredentialInput = new CreateCredentialInput(user, request.password());
        ProfileCreateRequest profileCreateRequest = profileMapper.toCreateProfileInput(request);
        profileService.createProfile(profileCreateRequest, user);
        credentialService.createCredential(createCredentialInput);
        TokenPair tokenPair = tokenService.generateTokenPair(user.getId());
        log.info("User signed up successfully with ID: {}", user.getId());
        return authMapper.toAuthResponse(user, tokenPair);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        log.info("Processing login request for email: {}", request.email());
        User user = userService.findByEmail(request.email());
        userService.validateUserIsActive(user);
        credentialService.validatePassword(user, request.password());
        TokenPair tokenPair = tokenService.generateTokenPair(user.getId());
        log.info("User logged in successfully with ID: {}", user.getId());
        return authMapper.toAuthResponse(user, tokenPair);
    }

    public TokenResponse refreshAccessToken(String refreshToken) {
        log.info("Processing token refresh request");
        if (!tokenService.isRefreshToken(refreshToken)) {
            log.warn("Invalid token type provided for refresh");
            throw new AppException("Invalid refresh token", HttpStatus.UNAUTHORIZED);
        }
        UUID userId = tokenService.validateRefreshToken(refreshToken);
        String newAccessToken = tokenService.generateAccessToken(userId);
        log.info("Access token refreshed for user ID: {}", userId);
        return new TokenResponse(newAccessToken, refreshToken);
    }
}
