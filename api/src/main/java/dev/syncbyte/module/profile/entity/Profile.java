package dev.syncbyte.module.profile.entity;

import dev.syncbyte.common.entity.BaseEntity;
import dev.syncbyte.module.auth.entity.User;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.*;

@Table(name = "profiles")
@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Profile extends BaseEntity {

    @OneToOne
    private User user;

    private String firstName;

    private String lastName;

    private String profilePictureUrl;

}
