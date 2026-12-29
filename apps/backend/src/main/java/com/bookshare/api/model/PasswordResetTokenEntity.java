package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetTokenEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long userId;

    @Column(nullable = false, unique = true)
    public String tokenHash;

    @Column(nullable = false)
    public LocalDateTime expiresAt;

    @Column(nullable = false)
    public boolean used = false;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();
}
