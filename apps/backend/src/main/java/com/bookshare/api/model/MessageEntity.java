package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "messages")
public class MessageEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long requestId;

    @Column(nullable = false)
    public Long senderId;

    @Column(nullable = false, length = 2000)
    public String text;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();
}
