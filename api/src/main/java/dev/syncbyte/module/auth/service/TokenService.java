package dev.syncbyte.module.auth.service;

import dev.syncbyte.module.auth.dto.TokenPair;
import dev.syncbyte.security.token.TokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TokenService {
    private final TokenProvider tokenProvider;

    public String generateAccessToken(UUID userId) {
        return tokenProvider.generateAccessToken(userId);
    }

    public String generateRefreshToken(UUID userId) {
        return tokenProvider.generateRefreshToken(userId);
    }

    public TokenPair generateTokenPair(UUID userId) {
        TokenProvider.TokenPair pair = tokenProvider.generateTokenPair(userId);
        return new TokenPair(pair.accessToken(), pair.refreshToken());
    }

    public UUID validateRefreshToken(String token) {
        return tokenProvider.validateRefreshToken(token);
    }

    public boolean isRefreshToken(String token) {
        return tokenProvider.isRefreshToken(token);
    }
}
