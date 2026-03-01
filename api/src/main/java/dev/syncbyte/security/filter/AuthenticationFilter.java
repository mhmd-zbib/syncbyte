package dev.syncbyte.security.filter;

import dev.syncbyte.common.exception.AppException;
import dev.syncbyte.security.authentication.AuthenticationStrategy;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Log4j2
public class AuthenticationFilter extends OncePerRequestFilter {
    private final List<AuthenticationStrategy> authStrategies;
    public static final String CACHED_USER_ATTR = "CACHED_AUTHENTICATED_USER";
    public static final String AUTH_ERROR_ATTR = "AUTH_ERROR";

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            tryAuthenticate(request);
        }
        filterChain.doFilter(request, response);
    }

    private void tryAuthenticate(HttpServletRequest request) {
        for (AuthenticationStrategy strategy : authStrategies) {
            if (!strategy.supports(request)) continue;
            Optional<String> token = strategy.extractToken(request);
            if (token.isEmpty()) continue;
            try {
                Optional<Authentication> auth = strategy.authenticate(token.get());
                if (auth.isPresent()) {
                    Authentication authentication = auth.get();
                    if (authentication instanceof UsernamePasswordAuthenticationToken upat) {
                        upat.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    }
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    strategy.getUser(authentication).ifPresent(user ->
                            request.setAttribute(CACHED_USER_ATTR, user)
                    );
                    log.debug("Authenticated via {}: {}", strategy.getType(), authentication.getName());
                    return;
                }
            } catch (AppException e) {
                log.debug("Authentication failed via {}: {}", strategy.getType(), e.getMessage());
                request.setAttribute(AUTH_ERROR_ATTR, e.getMessage());
                return;
            }
        }
    }
}
