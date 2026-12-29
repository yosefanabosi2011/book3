package com.bookshare.api.dto;

import com.bookshare.api.model.*;
import java.util.LinkedHashMap;
import java.util.Map;

public final class Views {
    private Views() {}

    /** Public user view: email and password are never exposed. */
    public static Map<String, Object> user(UserEntity u) {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("id", u.id);
        m.put("name", u.name);
        m.put("country", u.country);
        m.put("city", u.city);
        return m;
    }

    /** Only the account owner sees their own email and points. */
    public static Map<String, Object> me(UserEntity u, long unreadNotifications) {
        Map<String, Object> m = user(u);
        m.put("email", u.email);
        m.put("role", u.role);
        m.put("points", u.points);
        m.put("exchanged", u.exchanged);
        m.put("unreadNotifications", unreadNotifications);
        m.put("createdAt", u.createdAt);
        return m;
    }

    public static Map<String, Object> book(BookEntity b, String ownerName) {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("id", b.id);
        m.put("ownerId", b.ownerId);
        m.put("ownerName", ownerName);
        m.put("title", b.title);
        m.put("author", b.author);
        m.put("category", b.category);
        m.put("grade", b.grade);
        m.put("country", b.country);
        m.put("city", b.city);
        m.put("condition", b.condition);
        m.put("description", b.description);
        m.put("imageUrl", b.imageUrl);
        m.put("type", b.type);
        m.put("status", b.status);
        m.put("hidden", b.hidden);
        m.put("createdAt", b.createdAt);
        return m;
    }

    public static Map<String, Object> request(BookRequestEntity r) {
        Map<String, Object> m = new LinkedHashMap<String, Object>();
        m.put("id", r.id);
        m.put("bookId", r.bookId);
        m.put("requesterId", r.requesterId);
        m.put("ownerId", r.ownerId);
        m.put("offeredBookId", r.offeredBookId);
        m.put("note", r.note);
        m.put("status", r.status);
        m.put("createdAt", r.createdAt);
        m.put("updatedAt", r.updatedAt);
        return m;
    }

    public static Map<String, Object> message(MessageEntity m) {
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("id", m.id);
        out.put("requestId", m.requestId);
        out.put("senderId", m.senderId);
        out.put("text", m.text);
        out.put("createdAt", m.createdAt);
        return out;
    }

    public static Map<String, Object> notification(NotificationEntity n) {
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("id", n.id);
        out.put("type", n.type);
        out.put("text", n.text);
        out.put("refId", n.refId);
        out.put("read", n.read);
        out.put("createdAt", n.createdAt);
        return out;
    }

    public static Map<String, Object> report(ReportEntity r) {
        Map<String, Object> out = new LinkedHashMap<String, Object>();
        out.put("id", r.id);
        out.put("reporterId", r.reporterId);
        out.put("bookId", r.bookId);
        out.put("userId", r.userId);
        out.put("reason", r.reason);
        out.put("details", r.details);
        out.put("status", r.status);
        out.put("createdAt", r.createdAt);
        return out;
    }
}
