package com.shop.auth;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {
    @GetMapping("/api/auth/csrf")
    CsrfToken csrf(CsrfToken token) {
        token.getToken(); // forces the XSRF-TOKEN cookie to be written
        return token;
    }
}
