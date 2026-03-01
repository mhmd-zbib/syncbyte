package dev.syncbyte.module.content.dto;

import dev.syncbyte.module.auth.entity.User;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateContentRequest {

    private User user;

}
