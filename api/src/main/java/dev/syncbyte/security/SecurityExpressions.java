package dev.syncbyte.security;

public final class SecurityExpressions {
    private SecurityExpressions() {}

    public static final String IS_USER = "hasRole('USER')";
    public static final String IS_ADMIN = "hasRole('ADMIN')";
    public static final String IS_USER_OR_ADMIN = "hasAnyRole('USER', 'ADMIN')";
    public static final String IS_AUTHENTICATED = "isAuthenticated()";
}
