package fit.arize.module.auth.dto;

import fit.arize.common.enums.Role;

public record CreateUserInput(
        String firstName,
        String lastName,
        String email,
        Role role
) {
}
