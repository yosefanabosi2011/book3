package com.bookshare.api.service;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.dto.Views;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.BookEntity;
import com.bookshare.api.model.ReportEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.BookRepository;
import com.bookshare.api.repo.ReportRepository;
import com.bookshare.api.repo.UserRepository;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModerationService {
    private final ReportRepository reports;
    private final BookRepository books;
    private final UserRepository users;

    public ModerationService(ReportRepository reports, BookRepository books, UserRepository users) {
        this.reports = reports;
        this.books = books;
        this.users = users;
    }

    @Transactional
    public Map<String, Object> report(Payloads.ReportInput in, Long reporterId) {
        if (in.bookId == null && in.userId == null) throw ApiException.bad("يجب تحديد الكتاب أو المستخدم المُبلَّغ عنه");
        if (in.bookId != null && !books.existsById(in.bookId)) throw ApiException.notFound("الكتاب غير موجود");
        if (in.userId != null && !users.existsById(in.userId)) throw ApiException.notFound("المستخدم غير موجود");
        if (in.userId != null && in.userId.equals(reporterId)) throw ApiException.bad("لا يمكنك الإبلاغ عن نفسك");
        ReportEntity r = new ReportEntity();
        r.reporterId = reporterId;
        r.bookId = in.bookId;
        r.userId = in.userId;
        r.reason = normalizeReason(in.reason);
        r.details = in.details == null ? null : in.details.trim();
        r.status = "open";
        reports.save(r);
        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("id", r.id);
        res.put("status", r.status);
        res.put("message", "تم استلام التبليغ، شكراً لتنبيهك");
        return res;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> allReports() {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (ReportEntity r : reports.findAllByOrderByCreatedAtDesc()) out.add(Views.report(r));
        return out;
    }

    @Transactional
    public Map<String, Object> moderateReport(Long id, Payloads.ReportModeration in) {
        ReportEntity r = reports.findById(id).orElseThrow(() -> ApiException.notFound("التبليغ غير موجود"));
        if (in.status == null) throw ApiException.bad("الحالة مطلوبة");
        r.status = in.status;
        reports.save(r);
        return Views.report(r);
    }

    @Transactional
    public Map<String, Object> hideBook(Long id, Payloads.AdminBookPatch in) {
        BookEntity b = books.findById(id).orElseThrow(() -> ApiException.notFound("الكتاب غير موجود"));
        if (in.hidden == null) throw ApiException.bad("حقل hidden مطلوب");
        b.hidden = in.hidden;
        books.save(b);
        return Views.book(b, users.findById(b.ownerId).map(u -> u.name).orElse("مستخدم"));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> allUsers() {
        List<Map<String, Object>> out = new ArrayList<Map<String, Object>>();
        for (UserEntity u : users.findAll()) {
            Map<String, Object> m = Views.me(u, 0);
            m.put("banned", u.banned);
            out.add(m);
        }
        return out;
    }

    @Transactional
    public Map<String, Object> banUser(Long id, Payloads.AdminUserPatch in) {
        UserEntity u = users.findById(id).orElseThrow(() -> ApiException.notFound("المستخدم غير موجود"));
        if (in.banned == null) throw ApiException.bad("حقل banned مطلوب");
        if (u.isAdmin()) throw ApiException.forbidden("لا يمكن حظر مدير");
        u.banned = in.banned;
        users.save(u);
        Map<String, Object> m = Views.me(u, 0);
        m.put("banned", u.banned);
        return m;
    }

    private static String normalizeReason(String raw) {
        String reason = raw == null ? "other" : raw.trim();
        String lower = reason.toLowerCase();
        if (lower.contains("بيع") || lower.contains("مال") || "sale".equals(lower)) return "sale";
        if (Arrays.asList("inappropriate", "fake", "spam", "other").contains(lower)) return lower;
        return reason.length() > 40 ? "other" : reason;
    }
}
