package com.shop.admin;

import java.time.LocalDate;

public record WorkRow(LocalDate date, Long userId, String user, String email, String title, String description) {}
