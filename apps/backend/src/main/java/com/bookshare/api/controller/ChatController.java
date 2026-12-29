package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.ChatService;
import java.util.List;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
public class ChatController {
    private final ChatService chats;

    public ChatController(ChatService chats) { this.chats = chats; }

    @GetMapping("/api/chats")
    public List<Map<String, Object>> listChats() {
        return chats.chats(Auth.requireUserId());
    }

    @GetMapping("/api/requests/{id}/messages")
    public List<Map<String, Object>> messages(@PathVariable Long id,
                                              @RequestParam(required = false) Long after) {
        return chats.listMessages(id, after, Auth.requireUserId());
    }

    @PostMapping("/api/requests/{id}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> send(@PathVariable Long id, @Valid @RequestBody Payloads.SendMessage in) {
        return chats.send(id, in.text, Auth.requireUserId());
    }
}
