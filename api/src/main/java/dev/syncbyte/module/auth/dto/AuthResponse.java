package dev.syncbyte.module.auth.dto;

import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        UUID userId,
        boolean isOnboarded,
        boolean isSubscribed
) {
}