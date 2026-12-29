package com.bookshare.api.service;

import com.bookshare.api.dto.Views;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.BookRequestEntity;
import com.bookshare.api.model.MessageEntity;
import com.bookshare.api.realtime.RequestStreamHub;
import com.bookshare.api.repo.BookRequestRepository;
import com.bookshare.api.repo.MessageRepository;
import com.bookshare.api.repo.UserRepository;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChatService {
    private final MessageRepository messages;
    private final BookRequestRepository requests;
    private final UserRepository users;
    private final RequestStreamHub hub;
    private final NotificationService notificationService;

    public ChatService(MessageRepository messages, BookRequestRepository requests,
                       UserRepository users, RequestStreamHub hub, NotificationService notificationService) {
        this.messages = messages;
        this.requests = requests;
        this.users = users;
        this.hub = hub;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMessages(Long requestId, Long afterId, Long userId) {
        BookRequestEntity br = permitted(requestId, userId);
        List<MessageEntity> rows = afterId == null
                ? messages.findByRequestIdOrderByCreatedAtAsc(br.id)
                : messages.findByRequestIdAndIdGreaterThanOrderByCreatedAtAsc(br.id, afterId);
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (MessageEntity m : rows) out.add(Views.message(m));
        return out;
    }

    @Transactional
    public Map<String, Object> send(Long requestId, String text, Long userId) {
        BookRequestEntity br = permitted(requestId, userId);
        MessageEntity m = new MessageEntity();
        m.requestId = br.id;
        m.senderId = userId;
        m.text = text.trim();
        messages.save(m);
        Map<String, Object> view = Views.message(m);
        hub.broadcast(br.id, view);
        Long recipient = br.requesterId.equals(userId) ? br.ownerId : br.requesterId;
        notificationService.push(recipient, "message", "وصلتك رسالة جديدة", br.id);
        return view;
    }

    /** One chat entry per request the user participates in. */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> chats(Long userId) {
        Set<Long> seen = new HashSet<Long>();
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        List<BookRequestEntity> all = new ArrayList<BookRequestEntity>();
        all.addAll(requests.findByRequesterIdOrderByCreatedAtDesc(userId));
        all.addAll(requests.findByOwnerIdOrderByCreatedAtDesc(userId));
        for (BookRequestEntity r : all) {
            if (!seen.add(r.id)) continue;
            Map<String, Object> m = new LinkedHashMap<String, Object>();
            m.put("requestId", r.id);
            m.put("bookId", r.bookId);
            m.put("status", r.status);
            Long otherId = r.requesterId.equals(userId) ? r.ownerId : r.requesterId;
            m.put("otherUserId", otherId);
            m.put("otherUserName", users.findById(otherId).map(u -> u.name).orElse("مستخدم"));
            MessageEntity last = messages.findFirstByRequestIdOrderByCreatedAtDesc(r.id);
            m.put("lastMessage", last == null ? null : Views.message(last));
            out.add(m);
        }
        return out;
    }

    public BookRequestEntity permitted(Long requestId, Long userId) {
        BookRequestEntity br = requests.findById(requestId)
                .orElseThrow(() -> ApiException.notFound("الطلب غير موجود"));
        if (!br.involves(userId)) throw ApiException.forbidden();
        return br;
    }
}
