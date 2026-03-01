package fit.arize.module.auth.service;

import fit.arize.common.exception.AppException;
import fit.arize.module.auth.dto.*;
import fit.arize.module.auth.entity.Credential;
import fit.arize.module.auth.entity.User;
import fit.arize.module.auth.mapper.AuthMapper;
import fit.arize.module.auth.mapper.UserMapper;
import fit.arize.module.profile.dto.CreateProfileInput;
import fit.arize.module.profile.mapper.ProfileMapper;
import fit.arize.module.profile.service.ProfileService;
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
    private final ProfileService profileService;
    private final ProfileMapper profileMapper;
    private final TokenService tokenService;
    private final UserMapper userMapper;
    private final AuthMapper authMapper;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        log.info("Processing signup request for email: {}", request.email());
        CreateUserInput createUserInput = userMapper.toCreateUserInput(request);
        User user = userService.createUser(createUserInput);
        CreateCredentialInput createCredentialInput = new CreateCredentialInput(user, request.password());
        CreateProfileInput createProfileInput = profileMapper.toCreateProfileInput(request);
        profileService.createProfile(user, createProfileInput);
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
        return new TokenResponse(newAccessToken, refreshToken );
    }

}
