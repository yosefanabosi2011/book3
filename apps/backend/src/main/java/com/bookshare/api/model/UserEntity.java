package com.bookshare.api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class UserEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String name;

    @Column(nullable = false)
    public String email;

    @JsonIgnore
    @Column(nullable = false)
    public String passwordHash;

    @Column(nullable = false)
    public String role = "USER";

    public String country;
    public String city;

    @Column(nullable = false)
    public int points = 0;

    @Column(nullable = false)
    public int exchanged = 0;

    @Column(nullable = false)
    public boolean banned = false;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();

    public boolean isAdmin() { return "ADMIN".equals(role); }
}
