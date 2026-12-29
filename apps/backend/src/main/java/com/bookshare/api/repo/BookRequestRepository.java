package com.bookshare.api.repo;

import com.bookshare.api.model.BookRequestEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRequestRepository extends JpaRepository<BookRequestEntity, Long> {
    List<BookRequestEntity> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
    List<BookRequestEntity> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    boolean existsByBookIdAndRequesterIdAndStatusIn(Long bookId, Long requesterId, List<String> statuses);
}
