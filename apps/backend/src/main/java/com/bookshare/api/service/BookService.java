package com.bookshare.api.service;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.dto.Views;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.BookEntity;
import com.bookshare.api.model.FavoriteEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.BookRepository;
import com.bookshare.api.repo.FavoriteRepository;
import com.bookshare.api.repo.UserRepository;
import com.bookshare.api.security.Auth;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {
    private static final int PAGE_SIZE = 20;

    private final BookRepository books;
    private final UserRepository users;
    private final FavoriteRepository favorites;

    public BookService(BookRepository books, UserRepository users, FavoriteRepository favorites) {
        this.books = books;
        this.users = users;
        this.favorites = favorites;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> list(String q, String country, String city, String category,
                                    String grade, String type, int page) {
        String query = q == null ? "" : q.trim().toLowerCase();
        List<Map<String, Object>> items = new ArrayList<Map<String, Object>>();
        for (BookEntity b : books.findAll()) {
            // Hidden and completed books are excluded from public discovery.
            if (b.hidden || "done".equals(b.status)) continue;
            if (!query.isEmpty() && !(safe(b.title) + " " + safe(b.author) + " " + safe(b.description))
                    .toLowerCase().contains(query)) continue;
            if (has(country) && !country.trim().equalsIgnoreCase(safe(b.country))) continue;
            if (has(city) && !city.trim().equalsIgnoreCase(safe(b.city))) continue;
            if (has(category) && !category.trim().equalsIgnoreCase(safe(b.category))) continue;
            if (has(grade) && !grade.trim().equalsIgnoreCase(safe(b.grade))) continue;
            if (has(type) && !type.trim().equalsIgnoreCase(safe(b.type))) continue;
            items.add(Views.book(b, ownerName(b.ownerId)));
        }
        int total = items.size();
        int safePage = Math.max(1, page);
        int from = Math.min((safePage - 1) * PAGE_SIZE, total);
        int to = Math.min(from + PAGE_SIZE, total);
        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("items", items.subList(from, to));
        res.put("page", safePage);
        res.put("size", PAGE_SIZE);
        res.put("total", total);
        return res;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(Long id, Long viewerId, boolean admin) {
        BookEntity b = find(id);
        if ((b.hidden || "done".equals(b.status)) && !admin
                && (viewerId == null || !viewerId.equals(b.ownerId))) {
            throw ApiException.notFound("الكتاب غير موجود");
        }
        return Views.book(b, ownerName(b.ownerId));
    }

    @Transactional
    public Map<String, Object> create(Payloads.BookInput in, Long ownerId) {
        BookEntity b = new BookEntity();
        b.ownerId = ownerId;
        b.title = in.title.trim();
        b.author = trimToNull(in.author);
        b.category = in.category.trim();
        b.grade = trimToNull(in.grade);
        b.country = in.country.trim();
        b.city = in.city.trim();
        b.condition = trimToNull(in.condition);
        b.description = trimToNull(in.description);
        b.imageUrl = trimToNull(in.imageUrl);
        b.type = in.type == null ? "exchange" : in.type;
        b.status = "available";
        b.hidden = false;
        b.createdAt = LocalDateTime.now();
        b.updatedAt = LocalDateTime.now();
        books.save(b);
        return Views.book(b, ownerName(ownerId));
    }

    @Transactional
    public Map<String, Object> update(Long id, Payloads.BookPatch in, Long userId, boolean admin) {
        BookEntity b = find(id);
        if (!admin && !b.ownerId.equals(userId)) throw ApiException.forbidden();
        if (has(in.title)) b.title = in.title.trim();
        if (in.author != null) b.author = trimToNull(in.author);
        if (has(in.category)) b.category = in.category.trim();
        if (in.grade != null) b.grade = trimToNull(in.grade);
        if (has(in.country)) b.country = in.country.trim();
        if (has(in.city)) b.city = in.city.trim();
        if (in.condition != null) b.condition = trimToNull(in.condition);
        if (in.description != null) b.description = trimToNull(in.description);
        if (in.imageUrl != null) b.imageUrl = trimToNull(in.imageUrl);
        if (has(in.type) && (in.type.equals("exchange") || in.type.equals("donate"))) b.type = in.type;
        b.updatedAt = LocalDateTime.now();
        books.save(b);
        return Views.book(b, ownerName(b.ownerId));
    }

    @Transactional
    public void delete(Long id, Long userId, boolean admin) {
        BookEntity b = find(id);
        if (!admin && !b.ownerId.equals(userId)) throw ApiException.forbidden();
        favorites.deleteByBookId(id);
        books.delete(b);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> myBooks(Long userId) {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (BookEntity b : books.findByOwnerIdOrderByCreatedAtDesc(userId)) {
            out.add(Views.book(b, ownerName(b.ownerId)));
        }
        return out;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> favorites(Long userId) {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (FavoriteEntity f : favorites.findByUserIdOrderByCreatedAtDesc(userId)) {
            BookEntity b = books.findById(f.bookId).orElse(null);
            if (b != null && !b.hidden && !"done".equals(b.status)) {
                out.add(Views.book(b, ownerName(b.ownerId)));
            }
        }
        return out;
    }

    @Transactional
    public void toggleFavorite(Long bookId, Long userId) {
        find(bookId);
        Optional<FavoriteEntity> existing = favorites.findByUserIdAndBookId(userId, bookId);
        if (existing.isPresent()) {
            favorites.delete(existing.get());
        } else {
            FavoriteEntity f = new FavoriteEntity();
            f.userId = userId;
            f.bookId = bookId;
            favorites.save(f);
        }
    }

    public BookEntity find(Long id) {
        return books.findById(id).orElseThrow(() -> ApiException.notFound("الكتاب غير موجود"));
    }

    private String ownerName(Long ownerId) {
        UserEntity u = users.findById(ownerId).orElse(null);
        return u == null ? "مستخدم" : u.name;
    }

    private static boolean has(String s) { return s != null && !s.trim().isEmpty(); }
    private static String safe(String s) { return s == null ? "" : s; }
    private static String trimToNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
