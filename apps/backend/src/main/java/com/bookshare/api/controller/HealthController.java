package com.bookshare.api.controller;

import java.util.HashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
    @GetMapping("/api/health")
    public Map<String, Object> health() {
        Map<String, Object> res = new HashMap<String, Object>();
        res.put("status", "ok");
        res.put("service", "bookshare-backend");
        return res;
    }
}
