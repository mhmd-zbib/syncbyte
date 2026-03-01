package fit.arize.security.authentication;

import fit.arize.module.auth.entity.User;
import fit.arize.module.auth.service.UserService;
import fit.arize.security.token.TokenProvider;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Log4j2
public class JwtAuthenticationStrategy implements AuthenticationStrategy {
    private final TokenProvider tokenProvider;
    private final UserService userService;
    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    @Override
    public String getType() {
        return "JWT";
    }

    @Override
    public boolean supports(HttpServletRequest request) {
        String header = request.getHeader(AUTHORIZATION_HEADER);
        return StringUtils.hasText(header) && header.startsWith(BEARER_PREFIX);
    }

    @Override
    public Optional<String> extractToken(HttpServletRequest request) {
        String header = request.getHeader(AUTHORIZATION_HEADER);
        if (StringUtils.hasText(header) && header.startsWith(BEARER_PREFIX)) {
            return Optional.of(header.substring(BEARER_PREFIX.length()));
        }
        return Optional.empty();
    }

    @Override
    public Optional<Authentication> authenticate(String token) {
        try {
            UUID userId = tokenProvider.validateAccessToken(token);
            User user = userService.findById(userId);
            userService.validateUserIsActive(user);
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    user, null, user.getAuthorities()
            );
            log.debug("JWT authenticated user: {} (Role: {})", user.getEmail(), user.getRole());
            return Optional.of(auth);
        } catch (Exception e) {
            log.debug("JWT authentication failed: {}", e.getMessage());
            return Optional.empty();
        }
    }

    @Override
    public Optional<User> getUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof User user) {
            return Optional.of(user);
        }
        return Optional.empty();
    }
}
