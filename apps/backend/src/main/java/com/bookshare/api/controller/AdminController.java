package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.repo.UserRepository;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.ModerationService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final ModerationService moderation;
    private final UserRepository users;

    public AdminController(ModerationService moderation, UserRepository users) {
        this.moderation = moderation;
        this.users = users;
    }

    @GetMapping("/reports")
    public List<Map<String, Object>> reports() {
        Auth.requireAdmin(users);
        return moderation.allReports();
    }

    @PatchMapping("/reports/{id}")
    public Map<String, Object> moderate(@PathVariable Long id, @RequestBody Payloads.ReportModeration in) {
        Auth.requireAdmin(users);
        return moderation.moderateReport(id, in);
    }

    @PatchMapping("/books/{id}")
    public Map<String, Object> hideBook(@PathVariable Long id, @RequestBody Payloads.AdminBookPatch in) {
        Auth.requireAdmin(users);
        return moderation.hideBook(id, in);
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        Auth.requireAdmin(users);
        return moderation.allUsers();
    }

    @PatchMapping("/users/{id}")
    public Map<String, Object> banUser(@PathVariable Long id, @RequestBody Payloads.AdminUserPatch in) {
        Auth.requireAdmin(users);
        return moderation.banUser(id, in);
    }
}
