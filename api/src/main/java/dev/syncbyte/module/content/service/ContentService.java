package dev.syncbyte.module.content.service;

import dev.syncbyte.module.auth.entity.User;
import dev.syncbyte.module.auth.repository.UserRepository;
import dev.syncbyte.module.content.entity.Content;
import dev.syncbyte.module.content.repository.ContentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ContentService {

    private final ContentRepository contentRepository;
    private final UserRepository userRepository;

    public Content createContent(User user) {
        User managedUser = userRepository.getReferenceById(user.getId());
        Content content = new Content(managedUser);
        return contentRepository.save(content);
    }

}
