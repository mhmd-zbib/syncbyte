package fit.arize.module.auth.dto;

public record TokenResponse(
        String token,
        String refreshToken
) {
}
