package com.bookshare.api.service;

import com.bookshare.api.model.NotificationEntity;
import com.bookshare.api.repo.NotificationRepository;
import com.bookshare.api.security.Auth;
import com.bookshare.api.dto.Views;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationRepository repo;

    public NotificationService(NotificationRepository repo) {
        this.repo = repo;
    }

    public void push(Long userId, String type, String text, Long refId) {
        if (userId == null) return;
        NotificationEntity n = new NotificationEntity();
        n.userId = userId;
        n.type = type;
        n.text = text;
        n.refId = refId;
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> mine() {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (NotificationEntity n : repo.findByUserIdOrderByCreatedAtDesc(Auth.requireUserId())) {
            out.add(Views.notification(n));
        }
        return out;
    }

    @Transactional
    public Map<String, Object> markAllRead() {
        Long userId = Auth.requireUserId();
        List<NotificationEntity> list = repo.findByUserIdOrderByCreatedAtDesc(userId);
        int count = 0;
        for (NotificationEntity n : list) {
            if (!n.read) { n.read = true; count++; }
        }
        repo.saveAll(list);
        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("updated", count);
        return res;
    }

    public long unreadCount(Long userId) {
        return repo.countByUserIdAndReadFalse(userId);
    }
}
