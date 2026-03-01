package dev.syncbyte.module.auth.dto;

public record TokenResponse(
        String token,
        String refreshToken
) {
}
