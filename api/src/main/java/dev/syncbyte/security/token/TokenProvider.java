package dev.syncbyte.security.token;

import java.util.UUID;

public interface TokenProvider {
    String generateAccessToken(UUID userId);
    String generateRefreshToken(UUID userId);
    TokenPair generateTokenPair(UUID userId);
    UUID validateAccessToken(String token);
    UUID validateRefreshToken(String token);
    boolean isValidToken(String token);
    boolean isRefreshToken(String token);

    record TokenPair(String accessToken, String refreshToken) {}
}
