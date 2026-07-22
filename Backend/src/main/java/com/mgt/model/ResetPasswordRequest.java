package com.mgt.model;

public record ResetPasswordRequest(String email, String otp, String newPassword) {
}
