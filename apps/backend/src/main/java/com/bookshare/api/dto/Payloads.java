package com.bookshare.api.dto;

import javax.validation.constraints.*;

public final class Payloads {
    private Payloads() {}

    public static class Register {
        @NotBlank @Size(max = 100) public String name;
        @NotBlank @Email @Size(max = 200) public String email;
        @NotBlank @Size(min = 6, max = 100) public String password;
        @Size(max = 80) public String country;
        @Size(max = 80) public String city;
    }

    public static class Login {
        @NotBlank @Email public String email;
        @NotBlank public String password;
    }

    public static class Refresh {
        @NotBlank public String refreshToken;
    }

    public static class ForgotPassword {
        @NotBlank @Email public String email;
    }

    public static class ResetPassword {
        @NotBlank public String token;
        @NotBlank @Size(min = 6, max = 100) public String password;
    }

    public static class UpdateMe {
        @Size(max = 100) public String name;
        @Size(max = 80) public String country;
        @Size(max = 80) public String city;
    }

    public static class BookInput {
        @NotBlank @Size(max = 200) public String title;
        @Size(max = 150) public String author;
        @NotBlank @Size(max = 80) public String category;
        @Size(max = 40) public String grade;
        @NotBlank @Size(max = 80) public String country;
        @NotBlank @Size(max = 80) public String city;
        @Size(max = 40) public String condition;
        @Size(max = 2000) public String description;
        @Size(max = 500) public String imageUrl;
        @Pattern(regexp = "exchange|donate") public String type = "exchange";
        // status, hidden, ownerId, points are deliberately NOT accepted from clients.
    }

    public static class BookPatch {
        public String title;
        public String author;
        public String category;
        public String grade;
        public String country;
        public String city;
        public String condition;
        public String description;
        public String imageUrl;
        public String type;
    }

    public static class SignUpload {
        @NotBlank public String contentType;
        @NotNull @Positive public Long size;
    }

    public static class CreateRequest {
        @NotNull public Long bookId;
        public Long offeredBookId;
        @Size(max = 1000) public String note;
    }

    public static class SendMessage {
        @NotBlank @Size(max = 2000) public String text;
    }

    public static class ReportInput {
        public Long bookId;
        public Long userId;
        @NotBlank @Size(max = 40) public String reason;
        @Size(max = 2000) public String details;
    }

    public static class ReportModeration {
        @Pattern(regexp = "resolved|rejected") public String status;
    }

    public static class AdminBookPatch {
        public Boolean hidden;
    }

    public static class AdminUserPatch {
        public Boolean banned;
    }
}
