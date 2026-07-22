package com.mgt.controller;

import com.mgt.model.AppUser;
import com.mgt.model.ChangePasswordRequest;
import com.mgt.security.AccessControlService;
import com.mgt.service.AuthService;
import com.mgt.service.DashboardDataService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final DashboardDataService users;
    private final Path uploadDir;
    private final AuthService authService;
    private final AccessControlService access;
    private static final Set<String> TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    public ProfileController(DashboardDataService users, AuthService authService, AccessControlService access, @Value("${app.upload.dir:uploads}") String uploadDir) throws IOException {
        this.users = users;
        this.authService = authService;
        this.access = access;
        this.uploadDir = Paths.get(uploadDir, "profiles").toAbsolutePath().normalize();
        Files.createDirectories(this.uploadDir);
    }

    @PutMapping("/{id}")
    public AppUser updateProfile(@PathVariable Integer id, @RequestBody AppUser user, Authentication auth) {
        access.requireSelfOrAdmin(auth, id);
        return users.updateProfile(id, user);
    }

    @PutMapping("/{id}/password")
    public Map<String, String> changePassword(@PathVariable Integer id, @RequestBody ChangePasswordRequest request, Authentication auth) {
        access.requireSelfOrAdmin(auth, id);
        authService.changePassword(id, request);
        return Map.of("message", "Password changed successfully");
    }

    @PostMapping(value="/{id}/photo", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String,String> upload(@PathVariable Integer id, @RequestPart("file") MultipartFile file, Authentication auth) throws IOException {
        access.requireSelfOrAdmin(auth, id);
        if (file.isEmpty() || !TYPES.contains(file.getContentType())) throw new IllegalArgumentException("Only JPG, PNG or WEBP images are allowed");
        if (file.getSize() > 3 * 1024 * 1024) throw new IllegalArgumentException("Photo must be 3 MB or smaller");
        String ext = switch (file.getContentType()) { case "image/png" -> ".png"; case "image/webp" -> ".webp"; default -> ".jpg"; };
        String name = "user-" + id + "-" + UUID.randomUUID() + ext;
        Files.copy(file.getInputStream(), uploadDir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        String url = "/uploads/profiles/" + name;
        users.updateProfileImage(id, url);
        return Map.of("profileImage", url);
    }
}
