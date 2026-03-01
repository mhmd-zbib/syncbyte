package fit.arize.security.annotation;

import fit.arize.common.enums.Role;
import org.springframework.security.access.prepost.PreAuthorize;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasAnyRole('" + Role.ROLE_ADMIN + "', '" + Role.ROLE_COACH + "')")
public @interface IsAdminOrCoach {}
