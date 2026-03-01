package dev.syncbyte.security.token;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@ConfigurationProperties(prefix = "jwt")
@Validated
@Getter
@Setter
public class JwtProperties {
    @NotBlank(message = "JWT secret is required")
    @Size(min = 32, message = "JWT secret must be at least 32 characters")
    private String secret;

    @Min(value = 60000, message = "Access token expiration must be at least 1 minute")
    private long accessTokenExpiration = 900000; // 15 minutes

    @Min(value = 3600000, message = "Refresh token expiration must be at least 1 hour")
    private long refreshTokenExpiration = 604800000; // 7 days

    private String issuer = "arize";
}
