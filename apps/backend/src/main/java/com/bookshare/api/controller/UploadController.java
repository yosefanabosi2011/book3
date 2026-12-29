package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.security.Auth;
import com.bookshare.api.service.UploadService;
import java.io.InputStream;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {
    private final UploadService uploads;

    public UploadController(UploadService uploads) { this.uploads = uploads; }

    @PostMapping("/sign")
    public Map<String, Object> sign(@Valid @RequestBody Payloads.SignUpload in) {
        Auth.requireUserId();
        return uploads.sign(in);
    }

    @PutMapping("/put")
    public Map<String, Object> put(@RequestParam String key,
                                   @RequestParam long exp,
                                   @RequestParam String contentType,
                                   @RequestParam long size,
                                   @RequestParam String sig,
                                   InputStream body) {
        String imageUrl = uploads.store(key, exp, contentType, size, sig, body);
        Map<String, Object> res = new java.util.LinkedHashMap<String, Object>();
        res.put("status", "ok");
        res.put("imageUrl", imageUrl);
        return res;
    }
}
