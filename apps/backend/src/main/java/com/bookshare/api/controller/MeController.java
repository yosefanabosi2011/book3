package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.dto.Views;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.*;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.NotificationService;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
public class MeController {
    private final UserRepository users;
    private final BookRepository books;
    private final FavoriteRepository favorites;
    private final RefreshTokenRepository refreshTokens;
    private final NotificationService notifications;

    public MeController(UserRepository users, BookRepository books, FavoriteRepository favorites,
                        RefreshTokenRepository refreshTokens, NotificationService notifications) {
        this.users = users;
        this.books = books;
        this.favorites = favorites;
        this.refreshTokens = refreshTokens;
        this.notifications = notifications;
    }

    @GetMapping
    public Map<String, Object> me() {
        UserEntity u = Auth.requireUser(users);
        return Views.me(u, notifications.unreadCount(u.id));
    }

    @PatchMapping
    public Map<String, Object> update(@Valid @RequestBody Payloads.UpdateMe in) {
        UserEntity u = Auth.requireUser(users);
        if (in.name != null && !in.name.trim().isEmpty()) u.name = in.name.trim();
        if (in.country != null) u.country = in.country.trim();
        if (in.city != null) u.city = in.city.trim();
        users.save(u);
        return Views.me(u, notifications.unreadCount(u.id));
    }

    @DeleteMapping
    public void delete() {
        UserEntity u = Auth.requireUser(users);
        favorites.deleteByUserId(u.id);
        refreshTokens.deleteByUserId(u.id);
        books.deleteByOwnerId(u.id);
        users.delete(u);
    }
}
