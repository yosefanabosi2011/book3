package com.bookshare.api.security;

import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class Auth {
    private Auth() {}

    public static Long userId() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || !(a.getPrincipal() instanceof Long)) return null;
        return (Long) a.getPrincipal();
    }

    public static Long requireUserId() {
        Long id = userId();
        if (id == null) throw ApiException.unauthorized();
        return id;
    }

    public static UserEntity requireUser(UserRepository users) {
        Long id = requireUserId();
        UserEntity u = users.findById(id).orElseThrow(ApiException::unauthorized);
        if (u.banned) throw ApiException.forbidden();
        return u;
    }

    public static UserEntity requireAdmin(UserRepository users) {
        UserEntity u = requireUser(users);
        if (!u.isAdmin()) throw ApiException.forbidden();
        return u;
    }
}
