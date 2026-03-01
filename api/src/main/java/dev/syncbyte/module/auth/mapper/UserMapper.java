package dev.syncbyte.module.auth.mapper;

import dev.syncbyte.module.auth.dto.CreateUserInput;
import dev.syncbyte.module.auth.dto.SignupRequest;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {
    CreateUserInput toCreateUserInput(SignupRequest request);
}
