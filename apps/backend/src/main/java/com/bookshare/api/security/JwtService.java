package com.bookshare.api.security;

import com.bookshare.api.config.AppProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final AppProperties props;
    private final ObjectMapper mapper = new ObjectMapper();

    public JwtService(AppProperties props) {
        this.props = props;
    }

    public String issue(Long userId, String type) {
        long now = System.currentTimeMillis() / 1000;
        long ttl = "refresh".equals(type)
                ? props.getJwt().getRefreshTtlSeconds()
                : props.getJwt().getAccessTtlSeconds();
        Map<String, Object> claims = new HashMap<String, Object>();
        claims.put("sub", String.valueOf(userId));
        claims.put("typ", type);
        claims.put("iat", now);
        claims.put("exp", now + ttl);
        claims.put("jti", UUID.randomUUID().toString());
        try {
            String header = b64(mapper.writeValueAsBytes(header()));
            String payload = b64(mapper.writeValueAsBytes(claims));
            String signingInput = header + "." + payload;
            return signingInput + "." + b64(hmac(signingInput));
        } catch (Exception e) {
            throw new IllegalStateException("Cannot sign token", e);
        }
    }

    /** Returns claims only when signature is valid, token is unexpired, and type matches. */
    public Map<String, Object> verify(String token, String expectedType) {
        if (token == null || token.isEmpty()) return null;
        String[] parts = token.split("\\.");
        if (parts.length != 3) return null;
        try {
            String signingInput = parts[0] + "." + parts[1];
            byte[] expected = hmac(signingInput);
            byte[] actual = Base64.getUrlDecoder().decode(parts[2]);
            if (!MessageDigest.isEqual(expected, actual)) return null;
            @SuppressWarnings("unchecked")
            Map<String, Object> claims = mapper.readValue(Base64.getUrlDecoder().decode(parts[1]), Map.class);
            Number exp = (Number) claims.get("exp");
            if (exp == null || exp.longValue() < System.currentTimeMillis() / 1000) return null;
            if (expectedType != null && !expectedType.equals(claims.get("typ"))) return null;
            return claims;
        } catch (Exception e) {
            return null;
        }
    }

    public Long userId(Map<String, Object> claims) {
        try {
            return Long.valueOf(String.valueOf(claims.get("sub")));
        } catch (Exception e) {
            return null;
        }
    }

    public String hash(String raw) {
        return sha256(raw);
    }

    public String hmacHex(String data) {
        try {
            byte[] bytes = hmac(data);
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Cannot compute signature", e);
        }
    }

    private Map<String, Object> header() {
        Map<String, Object> h = new HashMap<String, Object>();
        h.put("alg", "HS256");
        h.put("typ", "JWT");
        return h;
    }

    private byte[] hmac(String data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(props.getJwt().getSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }

    private static String sha256(String data) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new IllegalStateException("Cannot hash", e);
        }
    }

    private static String b64(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String randomToken() {
        byte[] bytes = new byte[32];
        new java.security.SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
