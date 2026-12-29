package com.bookshare.api.controller;

import com.bookshare.api.service.NotificationService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me/notifications")
public class NotificationController {
    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) { this.notifications = notifications; }

    @GetMapping
    public List<Map<String, Object>> list() { return notifications.mine(); }

    @PostMapping("/read")
    public Map<String, Object> readAll() { return notifications.markAllRead(); }
}
