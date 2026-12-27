package com.shop.bill;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Embeddable
public record BillItem(@NotBlank @Size(max = 100) String name,
                       @Min(1) @Max(999) int quantity,
                       @NotNull @Positive @Digits(integer = 5, fraction = 2) BigDecimal price,
                       BigDecimal amount) {
    // The server works out the amount; whatever the browser sends is ignored.
    public BillItem withAmount() {
        return new BillItem(name, quantity, price, price.multiply(BigDecimal.valueOf(quantity)));
    }
}
