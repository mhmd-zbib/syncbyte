package dev.syncbyte.module.auth.entity;

import dev.syncbyte.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@EqualsAndHashCode(callSuper = true)
@Builder
@Table(name = "credentials")
@AllArgsConstructor
@NoArgsConstructor
public class Credential extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String password;

    private int failedLoginAttempts;

    private boolean isEmailVerified;

    private boolean isLocked;
}
