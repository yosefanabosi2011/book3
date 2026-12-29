package com.bookshare.api.repo;

import com.bookshare.api.model.ReportEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportRepository extends JpaRepository<ReportEntity, Long> {
    List<ReportEntity> findAllByOrderByCreatedAtDesc();
}
