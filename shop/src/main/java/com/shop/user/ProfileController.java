package com.shop.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    record Profile(Long id, String name, String email) {}
    record NameRequest(@NotBlank @Size(max = 100) String name) {}
    record PasswordRequest(@NotBlank String currentPassword,
                           @NotBlank @Size(min = 8, max = 72) String newPassword) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;

    ProfileController(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @GetMapping
    Profile get(Principal principal) {
        User u = current(principal);
        return new Profile(u.getId(), u.getName(), u.getEmail());
    }

    @PutMapping
    void rename(@Valid @RequestBody NameRequest req, Principal principal) {
        User u = current(principal);
        u.rename(req.name().strip());
        users.save(u);
    }

    @PutMapping("/password")
    void password(@Valid @RequestBody PasswordRequest req, Principal principal) {
        User u = current(principal);
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        u.changePassword(encoder.encode(req.newPassword()));
        users.save(u);
    }

    private User current(Principal principal) {
        return users.findByEmail(principal.getName()).orElseThrow();
    }
}
