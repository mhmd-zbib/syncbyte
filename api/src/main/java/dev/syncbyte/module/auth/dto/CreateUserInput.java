package dev.syncbyte.module.auth.dto;

import dev.syncbyte.module.auth.enums.Role;

public record CreateUserInput(
        String firstName,
        String lastName,
        String email,
        Role role
) {}
