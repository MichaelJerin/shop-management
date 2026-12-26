package com.shop.user;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.session.SessionInformation;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/staff")
public class StaffController {
    record Staff(Long id, String name, String email, boolean active) {}
    record ResetRequest(@NotBlank @Size(min = 8, max = 72) String newPassword) {}
    record ActiveRequest(@NotNull Boolean active) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final SessionRegistry sessions;

    StaffController(UserRepository users, PasswordEncoder encoder, SessionRegistry sessions) {
        this.users = users;
        this.encoder = encoder;
        this.sessions = sessions;
    }

    @GetMapping
    List<Staff> list() {
        return users.findAll().stream()
            .filter(u -> "USER".equals(u.getRole()))
            .map(u -> new Staff(u.getId(), u.getName(), u.getEmail(), u.isActive()))
            .toList();
    }

    @PutMapping("/{id}/password")
    void reset(@PathVariable Long id, @Valid @RequestBody ResetRequest req) {
        User user = staff(id);
        user.changePassword(encoder.encode(req.newPassword()));
        users.save(user);
        signOut(user.getEmail());
    }

    @PutMapping("/{id}/active")
    void active(@PathVariable Long id, @Valid @RequestBody ActiveRequest req) {
        User user = staff(id);
        user.setActive(req.active());
        users.save(user);
        if (!req.active()) signOut(user.getEmail());
    }

    // Only staff accounts can be changed here, never an admin.
    private User staff(Long id) {
        return users.findById(id)
            .filter(u -> "USER".equals(u.getRole()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private void signOut(String email) {
        sessions.getAllPrincipals().stream()
            .filter(p -> p instanceof UserDetails d && d.getUsername().equals(email))
            .flatMap(p -> sessions.getAllSessions(p, false).stream())
            .forEach(SessionInformation::expireNow);
    }
}
