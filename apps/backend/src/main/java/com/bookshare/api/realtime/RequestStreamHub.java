package com.bookshare.api.realtime;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

@Component
public class RequestStreamHub {
    private final Map<Long, Set<WebSocketSession>> sessions = new ConcurrentHashMap<Long, Set<WebSocketSession>>();
    private final ObjectMapper mapper = new ObjectMapper();

    public void register(Long requestId, WebSocketSession session) {
        sessions.computeIfAbsent(requestId, k -> ConcurrentHashMap.newKeySet()).add(session);
    }

    public void remove(Long requestId, WebSocketSession session) {
        Set<WebSocketSession> set = sessions.get(requestId);
        if (set != null) {
            set.remove(session);
            if (set.isEmpty()) sessions.remove(requestId);
        }
    }

    public void broadcast(Long requestId, Object payload) {
        Set<WebSocketSession> set = sessions.get(requestId);
        if (set == null || set.isEmpty()) return;
        String json;
        try {
            json = mapper.writeValueAsString(payload);
        } catch (Exception e) {
            return;
        }
        for (WebSocketSession s : set) {
            try {
                if (s.isOpen()) synchronized (s) { s.sendMessage(new TextMessage(json)); }
            } catch (IOException e) {
                remove(requestId, s);
            }
        }
    }
}
