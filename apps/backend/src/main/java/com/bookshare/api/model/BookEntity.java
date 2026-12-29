package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "books")
public class BookEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long ownerId;

    @Column(nullable = false)
    public String title;

    public String author;

    @Column(nullable = false)
    public String category;

    public String grade;

    @Column(nullable = false)
    public String country;

    @Column(nullable = false)
    public String city;

    public String condition;
    public String description;
    public String imageUrl;

    @Column(nullable = false)
    public String type = "exchange"; // exchange | donate

    @Column(nullable = false)
    public String status = "available"; // available | reserved | done

    @Column(nullable = false)
    public boolean hidden = false;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    public LocalDateTime updatedAt = LocalDateTime.now();
}
