package com.bookshare.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.web.server.LocalServerPort;
import org.springframework.http.*;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.test.context.TestPropertySource;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(properties = {
        "bookshare.dev.seed=true",
        "bookshare.dev.return-reset-token=true",
        "bookshare.uploads.dir=./target/test-uploads"
})
class ApiIntegrationTest {
    @LocalServerPort int port;
    @Autowired TestRestTemplate http;
    private final ObjectMapper json = new ObjectMapper();

    @BeforeEach
    void enablePatch() {
        // JDK HttpURLConnection rejects PATCH; use Apache HttpClient for the test client.
        http.getRestTemplate().setRequestFactory(new HttpComponentsClientHttpRequestFactory());
    }

    private String url(String path) { return "http://localhost:" + port + path; }

    private HttpEntity<String> auth(String token) {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        if (token != null) h.set(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        return new HttpEntity<String>(null, h);
    }

    private HttpEntity<String> body(Object payload, String token) throws Exception {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        if (token != null) h.set(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        return new HttpEntity<String>(json.writeValueAsString(payload), h);
    }

    private String login(String email, String password) throws Exception {
        ResponseEntity<String> res = http.postForEntity(url("/api/auth/login"),
                body(Map.of("email", email, "password", password), null), String.class);
        assertEquals(HttpStatus.OK, res.getStatusCode(), res.getBody());
        return json.readTree(res.getBody()).get("accessToken").asText();
    }

    private JsonNode tree(ResponseEntity<String> res) throws Exception {
        return json.readTree(res.getBody());
    }

    @Test
    void healthCatalogAndSeededBooks() throws Exception {
        ResponseEntity<String> health = http.getForEntity(url("/api/health"), String.class);
        assertEquals(HttpStatus.OK, health.getStatusCode());
        assertEquals("ok", tree(health).get("status").asText());

        ResponseEntity<String> countries = http.getForEntity(url("/api/countries"), String.class);
        assertTrue(tree(countries).size() > 0);

        ResponseEntity<String> books = http.getForEntity(url("/api/books"), String.class);
        JsonNode items = tree(books).get("items");
        assertTrue(items.size() >= 4);
        for (JsonNode b : items) {
            assertFalse(b.has("email"));
            assertFalse(b.has("passwordHash"));
        }
    }

    @Test
    void authHidesPasswordsAndPrivateEmail() throws Exception {
        String email = "test" + System.nanoTime() + "@kitabi.app";
        ResponseEntity<String> reg = http.postForEntity(url("/api/auth/register"),
                body(Map.of("name", "تجربة", "email", email, "password", "secret123",
                        "country", "فلسطين", "city", "جنين"), null), String.class);
        assertEquals(HttpStatus.CREATED, reg.getStatusCode(), reg.getBody());
        assertFalse(reg.getBody().contains("passwordHash"));
        String token = tree(reg).get("accessToken").asText();
        assertFalse(token.isEmpty());

        ResponseEntity<String> me = http.exchange(url("/api/me"), HttpMethod.GET, auth(token), String.class);
        assertEquals(HttpStatus.OK, me.getStatusCode());
        assertEquals(email, tree(me).get("email").asText());

        ResponseEntity<String> books = http.getForEntity(url("/api/books"), String.class);
        assertFalse(books.getBody().contains(email), "public catalog must not expose emails");
        assertFalse(books.getBody().contains("passwordHash"));

        ResponseEntity<String> unauth = http.getForEntity(url("/api/me"), String.class);
        assertEquals(HttpStatus.UNAUTHORIZED, unauth.getStatusCode());
    }

    @Test
    void completeIsOwnerOnlyAndAwardsPointsOnce() throws Exception {
        String owner = login("demo@kitabi.app", "123456");
        String requester = login("sara@kitabi.app", "123456");

        int ownerPointsBefore = tree(http.exchange(url("/api/me"), HttpMethod.GET, auth(owner), String.class))
                .get("points").asInt();
        int requesterPointsBefore = tree(http.exchange(url("/api/me"), HttpMethod.GET, auth(requester), String.class))
                .get("points").asInt();

        ResponseEntity<String> created = http.postForEntity(url("/api/books"),
                body(Map.of("title", "كتاب نقاط", "category", "روايات", "country", "فلسطين",
                        "city", "جنين", "type", "exchange"), owner), String.class);
        assertEquals(HttpStatus.CREATED, created.getStatusCode(), created.getBody());
        long bookId = tree(created).get("id").asLong();

        ResponseEntity<String> reqRes = http.postForEntity(url("/api/requests"),
                body(Map.of("bookId", bookId, "note", "أرغب بالتبادل"), requester), String.class);
        assertEquals(HttpStatus.CREATED, reqRes.getStatusCode(), reqRes.getBody());
        long requestId = tree(reqRes).get("id").asLong();

        ResponseEntity<String> forbiddenComplete = http.postForEntity(url("/api/requests/" + requestId + "/complete"),
                auth(requester), String.class);
        assertEquals(HttpStatus.FORBIDDEN, forbiddenComplete.getStatusCode());

        ResponseEntity<String> accepted = http.postForEntity(url("/api/requests/" + requestId + "/accept"),
                auth(owner), String.class);
        assertEquals(HttpStatus.OK, accepted.getStatusCode());
        assertEquals("accepted", tree(accepted).get("status").asText());

        ResponseEntity<String> completed = http.postForEntity(url("/api/requests/" + requestId + "/complete"),
                auth(owner), String.class);
        assertEquals(HttpStatus.OK, completed.getStatusCode(), completed.getBody());
        assertEquals("completed", tree(completed).get("status").asText());

        // Idempotent repeat must NOT award points a second time.
        ResponseEntity<String> repeat = http.postForEntity(url("/api/requests/" + requestId + "/complete"),
                auth(owner), String.class);
        assertEquals(HttpStatus.OK, repeat.getStatusCode());

        int ownerPointsAfter = tree(http.exchange(url("/api/me"), HttpMethod.GET, auth(owner), String.class))
                .get("points").asInt();
        int requesterPointsAfter = tree(http.exchange(url("/api/me"), HttpMethod.GET, auth(requester), String.class))
                .get("points").asInt();
        assertEquals(ownerPointsBefore + 10, ownerPointsAfter);
        assertEquals(requesterPointsBefore + 5, requesterPointsAfter);

        // Completed books disappear from public discovery but remain visible to their owner.
        assertEquals(HttpStatus.NOT_FOUND,
                http.getForEntity(url("/api/books/" + bookId), String.class).getStatusCode());
        ResponseEntity<String> bookAfter = http.exchange(url("/api/books/" + bookId),
                HttpMethod.GET, auth(owner), String.class);
        assertEquals(HttpStatus.OK, bookAfter.getStatusCode());
        assertEquals("done", tree(bookAfter).get("status").asText());
    }

    @Test
    void signedUploadRejectsTamperingAndStoresValidImage() throws Exception {
        String token = login("demo@kitabi.app", "123456");
        byte[] bytes = new byte[] { (byte) 0x89, 'P', 'N', 'G', };
        ResponseEntity<String> signed = http.postForEntity(url("/api/uploads/sign"),
                body(Map.of("contentType", "image/png", "size", bytes.length), token), String.class);
        assertEquals(HttpStatus.OK, signed.getStatusCode(), signed.getBody());
        String uploadPath = tree(signed).get("url").asText();
        String imageUrl = tree(signed).get("imageUrl").asText();

        HttpHeaders tamperedHeaders = new HttpHeaders();
        tamperedHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        ResponseEntity<String> bad = http.exchange(url(uploadPath.replace("sig=", "sig=0")),
                HttpMethod.PUT, new HttpEntity<byte[]>(bytes, tamperedHeaders), String.class);
        assertEquals(HttpStatus.FORBIDDEN, bad.getStatusCode());

        HttpHeaders okHeaders = new HttpHeaders();
        okHeaders.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        ResponseEntity<String> ok = http.exchange(url(uploadPath),
                HttpMethod.PUT, new HttpEntity<byte[]>(bytes, okHeaders), String.class);
        assertEquals(HttpStatus.OK, ok.getStatusCode(), ok.getBody());
        assertEquals(imageUrl, tree(ok).get("imageUrl").asText());

        ResponseEntity<byte[]> served = http.getForEntity(url(imageUrl), byte[].class);
        assertEquals(HttpStatus.OK, served.getStatusCode());
        assertArrayEquals(bytes, served.getBody());
    }

    @Test
    void reportsAdminModerationAndBan() throws Exception {
        String demo = login("demo@kitabi.app", "123456");
        String admin = login("admin@kitabi.app", "Admin@123");
        long targetUserId = 3; // sara, not the reporter
        ResponseEntity<String> rep = http.postForEntity(url("/api/reports"),
                body(Map.of("userId", targetUserId, "reason", "spam", "details", "تجربة"), demo), String.class);
        assertEquals(HttpStatus.CREATED, rep.getStatusCode(), rep.getBody());
        long reportId = tree(rep).get("id").asLong();

        ResponseEntity<String> list = http.exchange(url("/api/admin/reports"), HttpMethod.GET, auth(admin), String.class);
        assertEquals(HttpStatus.OK, list.getStatusCode());
        assertTrue(list.getBody().contains("\"id\":" + reportId));

        ResponseEntity<String> mod = http.exchange(url("/api/admin/reports/" + reportId), HttpMethod.PATCH,
                body(Map.of("status", "resolved"), admin), String.class);
        assertEquals(HttpStatus.OK, mod.getStatusCode());
        assertEquals("resolved", tree(mod).get("status").asText());

        ResponseEntity<String> forbidden = http.getForEntity(url("/api/admin/users"), String.class);
        assertEquals(HttpStatus.UNAUTHORIZED, forbidden.getStatusCode());
        ResponseEntity<String> asDemo = http.exchange(url("/api/admin/users"), HttpMethod.GET, auth(demo), String.class);
        assertEquals(HttpStatus.FORBIDDEN, asDemo.getStatusCode());

        ResponseEntity<String> books = http.getForEntity(url("/api/books"), String.class);
        long bookId = tree(books).get("items").get(0).get("id").asLong();
        ResponseEntity<String> hidden = http.exchange(url("/api/admin/books/" + bookId), HttpMethod.PATCH,
                body(Map.of("hidden", true), admin), String.class);
        assertEquals(HttpStatus.OK, hidden.getStatusCode());
        for (JsonNode b : tree(http.getForEntity(url("/api/books"), String.class)).get("items")) {
            assertNotEquals(bookId, b.get("id").asLong(), "hidden book must not appear in public list");
        }

        ResponseEntity<String> banned = http.exchange(url("/api/admin/users/2"), HttpMethod.PATCH,
                body(Map.of("banned", true), admin), String.class);
        assertEquals(HttpStatus.OK, banned.getStatusCode());
        assertEquals(HttpStatus.FORBIDDEN, http.postForEntity(url("/api/auth/login"),
                body(Map.of("email", "demo@kitabi.app", "password", "123456"), null), String.class).getStatusCode());
        // Restore for other test methods sharing the same context.
        http.exchange(url("/api/admin/users/2"), HttpMethod.PATCH,
                body(Map.of("banned", false), admin), String.class);
        http.exchange(url("/api/admin/books/" + bookId), HttpMethod.PATCH,
                body(Map.of("hidden", false), admin), String.class);
    }
}
