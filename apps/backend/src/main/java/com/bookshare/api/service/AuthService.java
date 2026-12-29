package com.bookshare.api.service;

import com.bookshare.api.config.AppProperties;
import com.bookshare.api.dto.Payloads;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.model.PasswordResetTokenEntity;
import com.bookshare.api.model.RefreshTokenEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.PasswordResetTokenRepository;
import com.bookshare.api.repo.RefreshTokenRepository;
import com.bookshare.api.repo.UserRepository;
import com.bookshare.api.security.JwtService;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AppProperties props;

    public AuthService(UserRepository users, RefreshTokenRepository refreshTokens,
                       PasswordResetTokenRepository resetTokens, PasswordEncoder encoder,
                       JwtService jwt, AppProperties props) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.resetTokens = resetTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.props = props;
    }

    @Transactional
    public Map<String, Object> register(Payloads.Register in) {
        String email = in.email.trim().toLowerCase();
        if (users.existsByEmail(email)) throw ApiException.conflict("البريد مسجّل مسبقاً");
        UserEntity u = new UserEntity();
        u.name = in.name.trim();
        u.email = email;
        u.passwordHash = encoder.encode(in.password);
        u.country = trimToNull(in.country);
        u.city = trimToNull(in.city);
        u.role = "USER";
        users.save(u);
        return tokenPair(u);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> login(Payloads.Login in) {
        UserEntity u = users.findByEmail(in.email.trim().toLowerCase())
                .orElseThrow(ApiException::unauthorized);
        if (u.banned) throw ApiException.forbidden();
        if (!encoder.matches(in.password, u.passwordHash)) throw ApiException.unauthorized();
        return tokenPair(u);
    }

    @Transactional
    public Map<String, Object> refresh(Payloads.Refresh in) {
        Map<String, Object> claims = jwt.verify(in.refreshToken, "refresh");
        if (claims == null) throw ApiException.unauthorized();
        String hash = jwt.hash(in.refreshToken);
        RefreshTokenEntity stored = refreshTokens.findByTokenHash(hash)
                .orElseThrow(ApiException::unauthorized);
        if (stored.revoked || stored.expiresAt.isBefore(LocalDateTime.now())) throw ApiException.unauthorized();
        UserEntity u = users.findById(stored.userId).orElseThrow(ApiException::unauthorized);
        if (u.banned) throw ApiException.forbidden();
        stored.revoked = true;
        refreshTokens.save(stored);
        return tokenPair(u);
    }

    @Transactional
    public void logout(String bearerToken) {
        if (bearerToken == null) return;
        String raw = bearerToken.startsWith("Bearer ") ? bearerToken.substring(7).trim() : bearerToken.trim();
        Map<String, Object> claims = jwt.verify(raw, "refresh");
        if (claims != null) {
            refreshTokens.findByTokenHash(jwt.hash(raw)).ifPresent(t -> {
                t.revoked = true;
                refreshTokens.save(t);
            });
        }
    }

    /** Always returns 200 to avoid revealing whether an email is registered. */
    @Transactional
    public Map<String, Object> forgotPassword(Payloads.ForgotPassword in) {
        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("message", "إذا كان البريد مسجّلاً فستصلك تعليمات إعادة التعيين");
        UserEntity u = users.findByEmail(in.email.trim().toLowerCase()).orElse(null);
        if (u == null) return res;
        String raw = JwtService.randomToken();
        PasswordResetTokenEntity t = new PasswordResetTokenEntity();
        t.userId = u.id;
        t.tokenHash = jwt.hash(raw);
        t.expiresAt = LocalDateTime.now().plusMinutes(30);
        resetTokens.save(t);
        if (props.getDev().isReturnResetToken()) {
            res.put("resetToken", raw);
            res.put("devOnly", true);
        }
        return res;
    }

    @Transactional
    public void resetPassword(Payloads.ResetPassword in) {
        PasswordResetTokenEntity t = resetTokens.findByTokenHash(jwt.hash(in.token.trim()))
                .orElseThrow(() -> ApiException.bad("رمز إعادة التعيين غير صالح"));
        if (t.used || t.expiresAt.isBefore(LocalDateTime.now())) {
            throw ApiException.bad("رمز إعادة التعيين منتهي أو مستخدم");
        }
        UserEntity u = users.findById(t.userId).orElseThrow(() -> ApiException.bad("المستخدم غير موجود"));
        u.passwordHash = encoder.encode(in.password);
        users.save(u);
        t.used = true;
        resetTokens.save(t);
    }

    private Map<String, Object> tokenPair(UserEntity u) {
        String access = jwt.issue(u.id, "access");
        String refresh = jwt.issue(u.id, "refresh");
        RefreshTokenEntity entity = new RefreshTokenEntity();
        entity.userId = u.id;
        entity.tokenHash = jwt.hash(refresh);
        entity.expiresAt = LocalDateTime.now().plusSeconds(props.getJwt().getRefreshTtlSeconds());
        refreshTokens.save(entity);
        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("accessToken", access);
        res.put("refreshToken", refresh);
        res.put("tokenType", "Bearer");
        res.put("expiresIn", props.getJwt().getAccessTtlSeconds());
        return res;
    }

    private static String trimToNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
