package dev.syncbyte.module.auth.dto;

import dev.syncbyte.module.auth.entity.User;

public record CreateCredentialInput(
        User user,
        String password
) {
}
