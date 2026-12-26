package com.shop.auth;

import com.shop.user.User;
import com.shop.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    record RegisterRequest(@NotBlank String name, @NotBlank @Email String email,
                           @NotBlank @Size(min = 8, max = 72) String password) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;

    AuthController(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @GetMapping("/csrf")
    CsrfToken csrf(CsrfToken token) {
        token.getToken(); // forces the XSRF-TOKEN cookie to be written
        return token;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    void register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        users.save(new User(req.name(), email, encoder.encode(req.password()), "USER"));
    }
}
