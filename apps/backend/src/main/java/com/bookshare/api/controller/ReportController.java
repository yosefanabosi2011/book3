package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.ModerationService;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ModerationService moderation;

    public ReportController(ModerationService moderation) { this.moderation = moderation; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> report(@Valid @RequestBody Payloads.ReportInput in) {
        return moderation.report(in, Auth.requireUserId());
    }
}
