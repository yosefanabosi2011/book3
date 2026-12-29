package com.bookshare.api.security;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** In-memory sliding-window rate limiter for abuse-prone endpoints. */
@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    private static final Rule[] RULES = {
        new Rule("POST", "/api/auth/register", 5, 15 * 60),
        new Rule("POST", "/api/auth/login", 10, 15 * 60),
        new Rule("POST", "/api/auth/forgot-password", 5, 15 * 60),
        new Rule("POST", "/api/books", 20, 60 * 60),
        new Rule("POST", "/api/requests", 30, 60 * 60),
        new Rule("POST", "/api/requests/\\d+/messages", 60, 60 * 60),
        new Rule("POST", "/api/reports", 20, 60 * 60),
    };

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        Rule rule = match(req.getMethod(), req.getRequestURI());
        if (rule != null) {
            Long userId = Auth.userId();
            String key = (userId != null ? "u:" + userId : "ip:" + clientIp(req)) + "|" + rule.path;
            long now = System.currentTimeMillis() / 1000;
            long windowStart = now - rule.windowSeconds;
            synchronized (hits) {
                Deque<Long> times = hits.computeIfAbsent(key, k -> new ArrayDeque<Long>());
                while (!times.isEmpty() && times.peekFirst() < windowStart) times.pollFirst();
                if (times.size() >= rule.maxRequests) {
                    res.setStatus(429);
                    res.setHeader("Retry-After", String.valueOf(rule.windowSeconds));
                    res.setContentType("application/json;charset=UTF-8");
                    res.getWriter().write("{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"محاولات كثيرة، حاول لاحقاً\"}");
                    return;
                }
                times.addLast(now);
                if (hits.size() > 5000) {
                    hits.entrySet().removeIf(e -> e.getValue().isEmpty() || e.getValue().peekLast() < windowStart);
                }
            }
        }
        chain.doFilter(req, res);
    }

    private Rule match(String method, String path) {
        for (Rule r : RULES) {
            if (!method.equalsIgnoreCase(r.method)) continue;
            if (path.matches(r.path)) return r;
        }
        return null;
    }

    private String clientIp(HttpServletRequest req) {
        String xff = req.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isEmpty()) return xff.split(",")[0].trim();
        return req.getRemoteAddr() == null ? "unknown" : req.getRemoteAddr();
    }

    private static class Rule {
        final String method;
        final String path;
        final int maxRequests;
        final int windowSeconds;
        Rule(String method, String path, int maxRequests, int windowSeconds) {
            this.method = method;
            this.path = path;
            this.maxRequests = maxRequests;
            this.windowSeconds = windowSeconds;
        }
    }
}
