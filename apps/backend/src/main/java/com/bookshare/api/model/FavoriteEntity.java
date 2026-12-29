package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "favorites", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "book_id"}))
public class FavoriteEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(name = "user_id", nullable = false)
    public Long userId;

    @Column(name = "book_id", nullable = false)
    public Long bookId;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();
}
