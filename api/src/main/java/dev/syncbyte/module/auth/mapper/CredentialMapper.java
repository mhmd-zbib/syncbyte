package dev.syncbyte.module.auth.mapper;

import dev.syncbyte.module.auth.dto.CreateCredentialInput;
import dev.syncbyte.module.auth.entity.Credential;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CredentialMapper {
    Credential toCredential(CreateCredentialInput input);
}
