package fit.arize.module.auth.mapper;

import fit.arize.module.auth.dto.AuthResponse;
import fit.arize.module.auth.dto.TokenPair;
import fit.arize.module.auth.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;


@Mapper(componentModel = "spring")
public interface AuthMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "isOnboarded", source = "user.onboarded")
    @Mapping(target = "isSubscribed", source = "user.subscribed")
    AuthResponse toAuthResponse(User user, TokenPair tokenPair);
}