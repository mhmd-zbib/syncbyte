package dev.syncbyte.module.profile.service;

import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.profile.dto.ProfileCreateRequest;
import dev.syncbyte.module.profile.entity.Profile;
import dev.syncbyte.module.profile.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;

    public Profile createProfile(ProfileCreateRequest request, User user) {

        Profile profile = Profile.builder()
                .user(user)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .build();

        return profileRepository.save(profile);
    }
}
