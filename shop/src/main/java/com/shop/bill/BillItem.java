package com.shop.bill;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Embeddable
public record BillItem(@NotBlank @Size(max = 100) String name,
                       @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal amount) {}
