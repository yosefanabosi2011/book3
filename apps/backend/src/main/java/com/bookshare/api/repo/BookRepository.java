package com.bookshare.api.repo;

import com.bookshare.api.model.BookEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<BookEntity, Long> {
    List<BookEntity> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    void deleteByOwnerId(Long ownerId);
}
