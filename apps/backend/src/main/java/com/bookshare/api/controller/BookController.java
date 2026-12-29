package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.UserRepository;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.BookService;
import java.util.List;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BookController {
    private final BookService books;
    private final UserRepository users;

    public BookController(BookService books, UserRepository users) {
        this.books = books;
        this.users = users;
    }

    @GetMapping("/books")
    public Map<String, Object> list(@RequestParam(required = false) String q,
                                    @RequestParam(required = false) String country,
                                    @RequestParam(required = false) String city,
                                    @RequestParam(required = false) String category,
                                    @RequestParam(required = false) String grade,
                                    @RequestParam(required = false) String type,
                                    @RequestParam(defaultValue = "1") int page,
                                    @RequestHeader(value = "Authorization", required = false) String bearer) {
        return books.list(q, country, city, category, grade, type, page);
    }

    @GetMapping("/books/{id}")
    public Map<String, Object> get(@PathVariable Long id,
                                   @RequestHeader(value = "Authorization", required = false) String bearer) {
        Long viewer = viewerId(bearer);
        return books.get(id, viewer, isAdmin(viewer));
    }

    @PostMapping("/books")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody Payloads.BookInput in) {
        return books.create(in, Auth.requireUserId());
    }

    @PatchMapping("/books/{id}")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Payloads.BookPatch in) {
        Long userId = Auth.requireUserId();
        return books.update(id, in, userId, isAdmin(userId));
    }

    @DeleteMapping("/books/{id}")
    public void delete(@PathVariable Long id) {
        Long userId = Auth.requireUserId();
        books.delete(id, userId, isAdmin(userId));
    }

    @GetMapping("/me/books")
    public List<Map<String, Object>> myBooks() {
        return books.myBooks(Auth.requireUserId());
    }

    @GetMapping("/me/favorites")
    public List<Map<String, Object>> favorites() {
        return books.favorites(Auth.requireUserId());
    }

    @PutMapping("/me/favorites/{bookId}")
    public void toggleFavorite(@PathVariable Long bookId) {
        books.toggleFavorite(bookId, Auth.requireUserId());
    }

    /** Optional Bearer token on public GETs lets owners/admins still see their hidden/done books by id. */
    private Long viewerId(String bearer) {
        if (bearer == null || !bearer.startsWith("Bearer ")) return null;
        return Auth.userId();
    }

    private boolean isAdmin(Long userId) {
        if (userId == null) return false;
        UserEntity u = users.findById(userId).orElse(null);
        return u != null && u.isAdmin() && !u.banned;
    }
}
