package com.bookshare.api.controller;

import com.bookshare.api.dto.Payloads;
import com.bookshare.api.service.AuthService;
import java.util.Map;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) { this.auth = auth; }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@Valid @RequestBody Payloads.Register in) {
        return auth.register(in);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Payloads.Login in) {
        return auth.login(in);
    }

    @PostMapping("/refresh")
    public Map<String, Object> refresh(@Valid @RequestBody Payloads.Refresh in) {
        return auth.refresh(in);
    }

    @PostMapping("/logout")
    public void logout(@RequestHeader(value = "Authorization", required = false) String bearer) {
        auth.logout(bearer);
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@Valid @RequestBody Payloads.ForgotPassword in) {
        return auth.forgotPassword(in);
    }

    @PostMapping("/reset-password")
    public void resetPassword(@Valid @RequestBody Payloads.ResetPassword in) {
        auth.resetPassword(in);
    }
}
