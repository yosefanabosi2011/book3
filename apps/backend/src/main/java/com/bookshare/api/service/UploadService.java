package com.bookshare.api.service;

import com.bookshare.api.config.AppProperties;
import com.bookshare.api.dto.Payloads;
import com.bookshare.api.error.ApiException;
import com.bookshare.api.security.JwtService;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class UploadService {
    private final AppProperties props;
    private final JwtService jwt;

    public UploadService(AppProperties props, JwtService jwt) {
        this.props = props;
        this.jwt = jwt;
    }

    public Map<String, Object> sign(Payloads.SignUpload in) {
        String contentType = "image/jpg".equals(in.contentType) ? "image/jpeg" : in.contentType;
        String ext = extension(contentType);
        if (ext == null) throw ApiException.bad("يُسمح بصور jpg و png و webp فقط");
        if (in.size <= 0 || in.size > props.getUploads().getMaxSizeBytes()) {
            throw ApiException.bad("حجم الصورة يتجاوز الحد المسموح");
        }
        String key = UUID.randomUUID().toString() + "." + ext;
        long exp = System.currentTimeMillis() / 1000 + props.getUploads().getSignatureTtlSeconds();
        String sig = signature(key, exp, contentType, in.size);
        String base = props.getUploads().getPublicBaseUrl();
        if (!base.endsWith("/")) base += "/";

        Map<String, Object> res = new LinkedHashMap<String, Object>();
        res.put("method", "PUT");
        String ct;
        try { ct = java.net.URLEncoder.encode(contentType, "UTF-8").replace("%2F", "/"); }
        catch (Exception e) { ct = contentType; }
        res.put("url", "/api/uploads/put?key=" + key + "&exp=" + exp
                + "&contentType=" + ct + "&size=" + in.size + "&sig=" + sig);
        res.put("imageUrl", base + key);
        res.put("expiresAt", exp);
        return res;
    }

    public String store(String key, long exp, String contentType, long size, String sig, InputStream body) {
        // Tolerate clients that leave the slash percent-encoded or double-encoded in the query string.
        if (contentType != null && contentType.contains("%")) {
            try { contentType = java.net.URLDecoder.decode(contentType, "UTF-8"); }
            catch (Exception ignored) {}
        }
        long now = System.currentTimeMillis() / 1000;
        if (key == null || !key.matches("[a-f0-9-]{36}\\.(jpg|png|webp)")
                || contentType == null || !contentType.equals(extensionContentType(key))
                || size <= 0 || size > props.getUploads().getMaxSizeBytes()
                || sig == null || exp < now) {
            throw ApiException.forbidden("رابط الرفع غير صالح أو منتهي");
        }
        String expected = signature(key, exp, contentType, size);
        if (!MessageDigest.isEqual(expected.getBytes(), sig.getBytes())) {
            throw ApiException.forbidden("توقيع الرفع غير صالح");
        }
        try {
            Path dir = Paths.get(props.getUploads().getDir()).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Path target = dir.resolve(key).normalize();
            if (!target.getParent().equals(dir)) throw ApiException.forbidden("مسار غير مسموح");
            long copied = 0;
            try (InputStream in = body) {
                byte[] buf = new byte[8192];
                int n;
                java.io.OutputStream out = Files.newOutputStream(target,
                        StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING, StandardOpenOption.WRITE);
                try {
                    while ((n = in.read(buf)) != -1) {
                        copied += n;
                        if (copied > size) {
                            out.close();
                            Files.deleteIfExists(target);
                            throw ApiException.bad("الملف أكبر من الحجم الموقّع");
                        }
                        out.write(buf, 0, n);
                    }
                } finally {
                    out.close();
                }
            }
            if (copied != size) {
                Files.deleteIfExists(target);
                throw ApiException.bad("حجم الملف لا يطابق التوقيع");
            }
            String base = props.getUploads().getPublicBaseUrl();
            return (base.endsWith("/") ? base : base + "/") + key;
        } catch (IOException e) {
            throw new ApiException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, "تعذر حفظ الصورة");
        }
    }

    private String signature(String key, long exp, String contentType, long size) {
        return jwt.hmacHex(key + "|" + exp + "|" + contentType + "|" + size);
    }

    private static String extension(String contentType) {
        if ("image/jpeg".equals(contentType) || "image/jpg".equals(contentType)) return "jpg";
        if ("image/png".equals(contentType)) return "png";
        if ("image/webp".equals(contentType)) return "webp";
        return null;
    }

    private static String extensionContentType(String key) {
        if (key.endsWith(".jpg")) return "image/jpeg";
        if (key.endsWith(".png")) return "image/png";
        if (key.endsWith(".webp")) return "image/webp";
        return null;
    }
}
