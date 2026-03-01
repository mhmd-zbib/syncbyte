package fit.arize.module.auth.mapper;

import fit.arize.module.auth.dto.CreateCredentialInput;
import fit.arize.module.auth.entity.Credential;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CredentialMapper {
    Credential toCredential(CreateCredentialInput input);
}
