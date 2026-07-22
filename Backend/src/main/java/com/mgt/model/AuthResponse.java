package com.mgt.model;
public record AuthResponse(Integer id,String name,String email,String phone,String role,String status,String joinDate,String profileImage,String token,long expiresIn){
 public static AuthResponse fromUser(AppUser u,String token,long expires){return new AuthResponse(u.id(),u.name(),u.email(),u.phone(),u.role(),u.status(),u.joinDate(),u.profileImage(),token,expires);}
}
