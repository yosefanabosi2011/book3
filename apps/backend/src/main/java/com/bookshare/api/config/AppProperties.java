package com.bookshare.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "bookshare")
public class AppProperties {
    private Jwt jwt = new Jwt();
    private Uploads uploads = new Uploads();
    private Dev dev = new Dev();
    private Cors cors = new Cors();

    public Jwt getJwt() { return jwt; }
    public void setJwt(Jwt jwt) { this.jwt = jwt; }
    public Uploads getUploads() { return uploads; }
    public void setUploads(Uploads uploads) { this.uploads = uploads; }
    public Dev getDev() { return dev; }
    public void setDev(Dev dev) { this.dev = dev; }
    public Cors getCors() { return cors; }
    public void setCors(Cors cors) { this.cors = cors; }

    public static class Cors {
        private String allowedOrigins = "http://localhost:3000";
        public String getAllowedOrigins() { return allowedOrigins; }
        public void setAllowedOrigins(String allowedOrigins) { this.allowedOrigins = allowedOrigins; }
    }

    public static class Jwt {
        private String secret = "dev-only-change-this-secret-bookshare-2026";
        private long accessTtlSeconds = 3600;
        private long refreshTtlSeconds = 2592000;

        public String getSecret() { return secret; }
        public void setSecret(String secret) { this.secret = secret; }
        public long getAccessTtlSeconds() { return accessTtlSeconds; }
        public void setAccessTtlSeconds(long accessTtlSeconds) { this.accessTtlSeconds = accessTtlSeconds; }
        public long getRefreshTtlSeconds() { return refreshTtlSeconds; }
        public void setRefreshTtlSeconds(long refreshTtlSeconds) { this.refreshTtlSeconds = refreshTtlSeconds; }
    }

    public static class Uploads {
        private String dir = "./uploads";
        private String publicBaseUrl = "/uploads/";
        private long maxSizeBytes = 5242880L;
        private long signatureTtlSeconds = 900L;

        public String getDir() { return dir; }
        public void setDir(String dir) { this.dir = dir; }
        public String getPublicBaseUrl() { return publicBaseUrl; }
        public void setPublicBaseUrl(String publicBaseUrl) { this.publicBaseUrl = publicBaseUrl; }
        public long getMaxSizeBytes() { return maxSizeBytes; }
        public void setMaxSizeBytes(long maxSizeBytes) { this.maxSizeBytes = maxSizeBytes; }
        public long getSignatureTtlSeconds() { return signatureTtlSeconds; }
        public void setSignatureTtlSeconds(long signatureTtlSeconds) { this.signatureTtlSeconds = signatureTtlSeconds; }
    }

    public static class Dev {
        private boolean returnResetToken = true;
        private boolean seed = true;

        public boolean isReturnResetToken() { return returnResetToken; }
        public void setReturnResetToken(boolean returnResetToken) { this.returnResetToken = returnResetToken; }
        public boolean isSeed() { return seed; }
        public void setSeed(boolean seed) { this.seed = seed; }
    }
}
