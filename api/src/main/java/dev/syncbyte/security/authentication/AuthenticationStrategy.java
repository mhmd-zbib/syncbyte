package dev.syncbyte.security.authentication;

import dev.syncbyte.module.auth.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;

import java.util.Optional;

public interface AuthenticationStrategy {
    String getType();
    boolean supports(HttpServletRequest request);
    Optional<String> extractToken(HttpServletRequest request);
    Optional<Authentication> authenticate(String token);
    Optional<User> getUser(Authentication authentication);
}
