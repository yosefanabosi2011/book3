package com.bookshare.api.service;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.dto.Views;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.BookEntity;
import com.bookshare.api.model.BookRequestEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.realtime.RequestStreamHub;
import com.bookshare.api.repo.BookRepository;
import com.bookshare.api.repo.BookRequestRepository;
import com.bookshare.api.repo.UserRepository;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RequestService {
    private static final List<String> ACTIVE = Arrays.asList("pending", "accepted");

    private final BookRequestRepository requests;
    private final BookRepository books;
    private final UserRepository users;
    private final NotificationService notifications;
    private final RequestStreamHub hub;

    public RequestService(BookRequestRepository requests, BookRepository books, UserRepository users,
                          NotificationService notifications, RequestStreamHub hub) {
        this.requests = requests;
        this.books = books;
        this.users = users;
        this.notifications = notifications;
        this.hub = hub;
    }

    @Transactional
    public Map<String, Object> create(Payloads.CreateRequest in, Long requesterId) {
        BookEntity book = books.findById(in.bookId)
                .orElseThrow(() -> ApiException.notFound("الكتاب غير موجود"));
        if (book.hidden || !"available".equals(book.status)) {
            throw ApiException.conflict("الكتاب غير متاح للطلب حالياً");
        }
        if (book.ownerId.equals(requesterId)) throw ApiException.bad("لا يمكنك طلب كتابك");
        if (requests.existsByBookIdAndRequesterIdAndStatusIn(book.id, requesterId, ACTIVE)) {
            throw ApiException.conflict("لديك طلب جارٍ بالفعل لهذا الكتاب");
        }
        if (in.offeredBookId != null) {
            BookEntity offered = books.findById(in.offeredBookId)
                    .orElseThrow(() -> ApiException.notFound("الكتاب المعروض غير موجود"));
            if (!offered.ownerId.equals(requesterId)) throw ApiException.forbidden();
            if (!"available".equals(offered.status) || offered.hidden) {
                throw ApiException.conflict("الكتاب المعروض غير متاح");
            }
        }
        BookRequestEntity r = new BookRequestEntity();
        r.bookId = book.id;
        r.requesterId = requesterId;
        r.ownerId = book.ownerId;
        r.offeredBookId = in.offeredBookId;
        r.note = in.note == null ? null : in.note.trim();
        r.status = "pending";
        requests.save(r);
        book.status = "reserved";
        book.updatedAt = LocalDateTime.now();
        books.save(book);
        notifications.push(book.ownerId, "request_created", "طلب جديد على كتابك", r.id);
        return Views.request(r);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> list(String box, Long userId) {
        if (box == null || box.trim().isEmpty()) box = "incoming";
        List<BookRequestEntity> rows = "outgoing".equals(box)
                ? requests.findByRequesterIdOrderByCreatedAtDesc(userId)
                : requests.findByOwnerIdOrderByCreatedAtDesc(userId);
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (BookRequestEntity r : rows) out.add(Views.request(r));
        return out;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> get(Long id, Long userId) {
        return Views.request(permitted(id, userId, null));
    }

    @Transactional
    public Map<String, Object> accept(Long id, Long userId) {
        BookRequestEntity r = permitted(id, userId, "owner");
        requireStatus(r, "pending");
        r.status = "accepted";
        r.updatedAt = LocalDateTime.now();
        requests.save(r);
        notifications.push(r.requesterId, "request_accepted", "تم قبول طلبك", r.id);
        return Views.request(r);
    }

    @Transactional
    public Map<String, Object> reject(Long id, Long userId) {
        BookRequestEntity r = permitted(id, userId, "owner");
        requireStatus(r, "pending");
        r.status = "rejected";
        r.updatedAt = LocalDateTime.now();
        requests.save(r);
        releaseBook(r.bookId);
        notifications.push(r.requesterId, "request_rejected", "تم رفض طلبك", r.id);
        return Views.request(r);
    }

    @Transactional
    public Map<String, Object> cancel(Long id, Long userId) {
        BookRequestEntity r = permitted(id, userId, "requester");
        requireStatus(r, "pending");
        r.status = "cancelled";
        r.updatedAt = LocalDateTime.now();
        requests.save(r);
        releaseBook(r.bookId);
        notifications.push(r.ownerId, "request_cancelled", "ألغى الطالب طلبه", r.id);
        return Views.request(r);
    }

    /** Points and exchanged counters are computed ONLY here, on the server. */
    @Transactional
    public Map<String, Object> complete(Long id, Long userId) {
        BookRequestEntity r = permitted(id, userId, "owner");
        if ("completed".equals(r.status)) return Views.request(r); // idempotent
        requireStatus(r, "accepted");
        r.status = "completed";
        r.updatedAt = LocalDateTime.now();
        requests.save(r);

        BookEntity book = books.findById(r.bookId).orElse(null);
        if (book != null) {
            book.status = "done";
            book.updatedAt = LocalDateTime.now();
            books.save(book);
        }
        UserEntity owner = users.findById(r.ownerId).orElse(null);
        UserEntity requester = users.findById(r.requesterId).orElse(null);
        if (owner != null) { owner.points += 10; owner.exchanged += 1; users.save(owner); }
        if (requester != null) { requester.points += 5; requester.exchanged += 1; users.save(requester); }

        notifications.push(r.ownerId, "completed", "تم تأكيد التسليم، حصلت على ١٠ نقاط", r.id);
        notifications.push(r.requesterId, "completed", "تم تأكيد التسليم، حصلت على ٥ نقاط", r.id);
        Map<String, Object> event = new LinkedHashMap<String, Object>();
        event.put("type", "completed");
        event.put("requestId", r.id);
        event.put("bookId", r.bookId);
        hub.broadcast(r.id, event);
        return Views.request(r);
    }

    private BookRequestEntity permitted(Long id, Long userId, String role) {
        BookRequestEntity r = requests.findById(id)
                .orElseThrow(() -> ApiException.notFound("الطلب غير موجود"));
        if (!r.involves(userId)) throw ApiException.forbidden();
        if ("owner".equals(role) && !r.ownerId.equals(userId)) throw ApiException.forbidden();
        if ("requester".equals(role) && !r.requesterId.equals(userId)) throw ApiException.forbidden();
        return r;
    }

    private void requireStatus(BookRequestEntity r, String expected) {
        if (!expected.equals(r.status)) throw ApiException.conflict("حالة الطلب لا تسمح بهذا الإجراء");
    }

    private void releaseBook(Long bookId) {
        BookEntity book = books.findById(bookId).orElse(null);
        if (book != null && "reserved".equals(book.status)) {
            book.status = "available";
            book.updatedAt = LocalDateTime.now();
            books.save(book);
        }
    }
}
