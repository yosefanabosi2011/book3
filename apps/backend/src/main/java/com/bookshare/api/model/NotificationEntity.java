package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "notifications")
public class NotificationEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long userId;

    public String type;
    public String text;
    public Long refId;

    @Column(nullable = false)
    public boolean read = false;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();
}
