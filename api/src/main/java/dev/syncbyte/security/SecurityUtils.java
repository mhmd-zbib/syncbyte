package dev.syncbyte.security;

import dev.syncbyte.module.auth.enums.Role;
import dev.syncbyte.module.auth.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;
import java.util.UUID;

public final class SecurityUtils {
    private SecurityUtils() {}

    public static Optional<User> getCurrentUser() {
        return getAuthentication()
                .map(Authentication::getPrincipal)
                .filter(User.class::isInstance)
                .map(User.class::cast);
    }

    public static Optional<UUID> getCurrentUserId() {
        return getCurrentUser().map(User::getId);
    }

    public static Optional<String> getCurrentUserEmail() {
        return getCurrentUser().map(User::getEmail);
    }

    public static Optional<Role> getCurrentUserRole() {
        return getCurrentUser().map(User::getRole);
    }

    public static boolean hasRole(Role role) {
        return role != null && getCurrentUserRole().map(r -> r == role).orElse(false);
    }

    public static boolean hasAnyRole(Role... roles) {
        if (roles == null || roles.length == 0) return false;
        return getCurrentUserRole().map(r -> {
            for (Role role : roles) if (r == role) return true;
            return false;
        }).orElse(false);
    }

    public static boolean isAuthenticated() {
        return getAuthentication().isPresent();
    }

    private static Optional<Authentication> getAuthentication() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return Optional.empty();
        if ("anonymousUser".equals(auth.getPrincipal())) return Optional.empty();
        return Optional.of(auth);
    }
}
