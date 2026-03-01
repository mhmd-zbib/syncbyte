package dev.syncbyte.module.profile.mapper;

import dev.syncbyte.module.auth.dto.SignupRequest;
import dev.syncbyte.module.profile.dto.ProfileCreateRequest;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProfileMapper {

    ProfileCreateRequest toCreateProfileInput(SignupRequest request);

}
