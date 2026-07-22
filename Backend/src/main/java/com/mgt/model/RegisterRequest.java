package com.mgt.model;

public record RegisterRequest(
        String name,
        String email,
        String phone,
        String password,
        String role
) {
}
