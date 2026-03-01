package dev.syncbyte.security.token;

import dev.syncbyte.common.exception.AppException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Log4j2
public class JwtTokenProvider implements TokenProvider {
    private final JwtProperties properties;
    private SecretKey signingKey;
    private static final String TOKEN_TYPE_CLAIM = "type";
    private static final String ACCESS_TOKEN = "access";
    private static final String REFRESH_TOKEN = "refresh";

    @PostConstruct
    public void init() {
        if (properties.getSecret() == null || properties.getSecret().length() < 32) {
            throw new IllegalStateException("JWT secret must be at least 32 characters");
        }
        this.signingKey = Keys.hmacShaKeyFor(properties.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public String generateAccessToken(UUID userId) {
        return buildToken(userId, properties.getAccessTokenExpiration(), ACCESS_TOKEN);
    }

    @Override
    public String generateRefreshToken(UUID userId) {
        return buildToken(userId, properties.getRefreshTokenExpiration(), REFRESH_TOKEN);
    }

    @Override
    public TokenPair generateTokenPair(UUID userId) {
        return new TokenPair(generateAccessToken(userId), generateRefreshToken(userId));
    }

    @Override
    public UUID validateAccessToken(String token) {
        Claims claims = parseToken(token);
        validateTokenType(claims, ACCESS_TOKEN);
        return UUID.fromString(claims.getSubject());
    }

    @Override
    public UUID validateRefreshToken(String token) {
        Claims claims = parseToken(token);
        validateTokenType(claims, REFRESH_TOKEN);
        return UUID.fromString(claims.getSubject());
    }

    @Override
    public boolean isValidToken(String token) {
        try {
            parseToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean isRefreshToken(String token) {
        try {
            Claims claims = parseToken(token);
            return REFRESH_TOKEN.equals(claims.get(TOKEN_TYPE_CLAIM, String.class));
        } catch (Exception e) {
            return false;
        }
    }

    private String buildToken(UUID userId, long expirationMs, String tokenType) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        return Jwts.builder()
                .subject(userId.toString())
                .claim(TOKEN_TYPE_CLAIM, tokenType)
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey)
                .compact();
    }

    private Claims parseToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException e) {
            log.debug("Token expired: {}", e.getMessage());
            throw new AppException("Token expired", HttpStatus.UNAUTHORIZED);
        } catch (JwtException e) {
            log.debug("Invalid token: {}", e.getMessage());
            throw new AppException("Invalid token", HttpStatus.UNAUTHORIZED);
        }
    }

    private void validateTokenType(Claims claims, String expectedType) {
        String type = claims.get(TOKEN_TYPE_CLAIM, String.class);
        if (!expectedType.equals(type)) {
            throw new AppException("Invalid token type", HttpStatus.UNAUTHORIZED);
        }
    }
}
