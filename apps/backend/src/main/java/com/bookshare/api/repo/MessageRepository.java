package com.bookshare.api.repo;

import com.bookshare.api.model.MessageEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MessageRepository extends JpaRepository<MessageEntity, Long> {
    List<MessageEntity> findByRequestIdOrderByCreatedAtAsc(Long requestId);
    List<MessageEntity> findByRequestIdAndIdGreaterThanOrderByCreatedAtAsc(Long requestId, Long afterId);
    long countByRequestId(Long requestId);
    MessageEntity findFirstByRequestIdOrderByCreatedAtDesc(Long requestId);
}
