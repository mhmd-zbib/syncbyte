package fit.arize.module.auth.dto;

import fit.arize.module.auth.entity.User;

public record CreateCredentialInput(
        User user,
        String password
) {
}
