package fit.arize.security;

public final class SecurityExpressions {
    private SecurityExpressions() {}

    public static final String IS_CLIENT = "hasRole('CLIENT')";
    public static final String IS_COACH = "hasRole('COACH')";
    public static final String IS_ADMIN = "hasRole('ADMIN')";
    public static final String IS_CLIENT_OR_COACH = "hasAnyRole('CLIENT', 'COACH')";
    public static final String IS_COACH_OR_ADMIN = "hasAnyRole('COACH', 'ADMIN')";
    public static final String IS_ANY_USER = "hasAnyRole('CLIENT', 'COACH', 'ADMIN')";
    public static final String IS_AUTHENTICATED = "isAuthenticated()";
}
