package com.bookshare.api.config;

import com.bookshare.api.model.BookRequestEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.realtime.RequestStreamHub;
import com.bookshare.api.repo.BookRequestRepository;
import com.bookshare.api.repo.UserRepository;
import com.bookshare.api.security.JwtService;
import java.net.URI;
import java.util.Map;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    private final RequestStreamHub hub;
    private final AppProperties props;
    private final AuthHandshakeInterceptor interceptor;

    public WebSocketConfig(RequestStreamHub hub, AppProperties props, AuthHandshakeInterceptor interceptor) {
        this.hub = hub;
        this.props = props;
        this.interceptor = interceptor;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new StreamHandler(hub), "/api/requests/*/stream")
                .addInterceptors(interceptor)
                .setAllowedOriginPatterns(props.getCors().getAllowedOrigins().split(","));
    }

    /** Only the two parties of a request may open its stream. */
    @org.springframework.stereotype.Component
    public static class AuthHandshakeInterceptor implements HandshakeInterceptor {
        private final JwtService jwt;
        private final UserRepository users;
        private final BookRequestRepository requests;

        public AuthHandshakeInterceptor(JwtService jwt, UserRepository users, BookRequestRepository requests) {
            this.jwt = jwt;
            this.users = users;
            this.requests = requests;
        }

        @Override
        public boolean beforeHandshake(ServerHttpRequest req, ServerHttpResponse res,
                                       WebSocketHandler wsHandler, Map<String, Object> attributes) {
            URI uri = req.getURI();
            String path = uri.getPath();
            Long requestId = parseRequestId(path);
            String token = queryParam(uri, "token");
            if (token == null || token.isEmpty()) {
                String auth = req.getHeaders().getFirst("Authorization");
                if (auth != null && auth.startsWith("Bearer ")) token = auth.substring(7).trim();
            }
            Map<String, Object> claims = jwt.verify(token, "access");
            Long userId = claims == null ? null : jwt.userId(claims);
            if (userId == null || requestId == null) {
                res.setStatusCode(org.springframework.http.HttpStatus.UNAUTHORIZED);
                return false;
            }
            UserEntity user = users.findById(userId).orElse(null);
            BookRequestEntity br = requests.findById(requestId).orElse(null);
            if (user == null || user.banned || br == null || !br.involves(userId)) {
                res.setStatusCode(org.springframework.http.HttpStatus.FORBIDDEN);
                return false;
            }
            attributes.put("userId", userId);
            attributes.put("requestId", requestId);
            return true;
        }

        @Override
        public void afterHandshake(ServerHttpRequest req, ServerHttpResponse res,
                                   WebSocketHandler wsHandler, Exception ex) {}

        private Long parseRequestId(String path) {
            try {
                String[] parts = path.split("/");
                // /api/requests/{id}/stream
                if (parts.length == 5 && "api".equals(parts[1]) && "requests".equals(parts[2])
                        && "stream".equals(parts[4])) return Long.valueOf(parts[3]);
            } catch (Exception ignored) {}
            return null;
        }

        private String queryParam(URI uri, String name) {
            if (uri.getRawQuery() == null) return null;
            for (String part : uri.getRawQuery().split("&")) {
                String[] kv = part.split("=", 2);
                if (kv.length == 2 && name.equals(kv[0])) {
                    try { return java.net.URLDecoder.decode(kv[1], "UTF-8"); }
                    catch (Exception e) { return null; }
                }
            }
            return null;
        }
    }

    private static class StreamHandler extends TextWebSocketHandler {
        private final RequestStreamHub hub;
        StreamHandler(RequestStreamHub hub) { this.hub = hub; }

        @Override
        protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
            // Messages are persisted via POST /api/requests/{id}/messages; ignore client frames.
        }

        @Override
        public void afterConnectionEstablished(WebSocketSession session) {
            Long requestId = (Long) session.getAttributes().get("requestId");
            if (requestId != null) hub.register(requestId, session);
        }

        @Override
        public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) {
            Long requestId = (Long) session.getAttributes().get("requestId");
            if (requestId != null) hub.remove(requestId, session);
        }
    }
}
