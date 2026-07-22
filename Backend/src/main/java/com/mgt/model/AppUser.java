package com.mgt.model;

public record AppUser(
        Integer id,
        String name,
        String email,
        String phone,
        String role,
        String status,
        String joinDate,
        String profileImage
) {
    public AppUser withId(Integer newId) {
        return new AppUser(newId, name, email, phone, role, status, joinDate, profileImage);
    }
    public AppUser withUpdated(String newName, String newEmail, String newPhone,
                               String newRole, String newStatus) {
        return new AppUser(id, newName, newEmail, newPhone, newRole, newStatus, joinDate, profileImage);
    }
}
