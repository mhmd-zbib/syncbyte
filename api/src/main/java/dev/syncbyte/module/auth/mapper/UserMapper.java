package fit.arize.module.auth.mapper;

import fit.arize.module.auth.dto.CreateUserInput;
import fit.arize.module.auth.dto.SignupRequest;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {
    CreateUserInput toCreateUserInput(SignupRequest request);

}
