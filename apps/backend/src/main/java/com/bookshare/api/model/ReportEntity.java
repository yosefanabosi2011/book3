package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "reports")
public class ReportEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long reporterId;

    public Long bookId;
    public Long userId;

    @Column(nullable = false)
    public String reason; // sale | inappropriate | fake | spam | other

    @Column(length = 2000)
    public String details;

    @Column(nullable = false)
    public String status = "open"; // open | resolved | rejected

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();
}
