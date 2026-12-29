package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.RequestService;
import java.util.List;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requests")
public class RequestController {
    private final RequestService requests;

    public RequestController(RequestService requests) { this.requests = requests; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody Payloads.CreateRequest in) {
        return requests.create(in, Auth.requireUserId());
    }

    @GetMapping
    public List<Map<String, Object>> list(@RequestParam(defaultValue = "incoming") String box) {
        return requests.list(box, Auth.requireUserId());
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable Long id) {
        return requests.get(id, Auth.requireUserId());
    }

    @PostMapping("/{id}/accept")
    public Map<String, Object> accept(@PathVariable Long id) {
        return requests.accept(id, Auth.requireUserId());
    }

    @PostMapping("/{id}/reject")
    public Map<String, Object> reject(@PathVariable Long id) {
        return requests.reject(id, Auth.requireUserId());
    }

    @PostMapping("/{id}/cancel")
    public Map<String, Object> cancel(@PathVariable Long id) {
        return requests.cancel(id, Auth.requireUserId());
    }

    @PostMapping("/{id}/complete")
    public Map<String, Object> complete(@PathVariable Long id) {
        return requests.complete(id, Auth.requireUserId());
    }
}
