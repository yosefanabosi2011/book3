package com.bookshare.api.model;

import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "book_requests")
public class BookRequestEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public Long bookId;

    @Column(nullable = false)
    public Long requesterId;

    @Column(nullable = false)
    public Long ownerId;

    public Long offeredBookId;
    public String note;

    @Column(nullable = false)
    public String status = "pending"; // pending | accepted | rejected | completed | cancelled

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    public LocalDateTime updatedAt = LocalDateTime.now();

    public boolean involves(Long userId) {
        return requesterId != null && ownerId != null
                && (requesterId.equals(userId) || ownerId.equals(userId));
    }
}
