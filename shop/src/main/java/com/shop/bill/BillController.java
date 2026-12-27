package com.shop.bill;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/bills")
public class BillController {
    // Only these fields are accepted and stored.
    record BillRequest(@NotNull LocalDate billDate,
                       @NotBlank @Size(max = 150) String clientName,
                       @NotNull @Pattern(regexp = "Cash|Cheque|UPI") String payMethod,
                       @Size(max = 300) String note,
                       @PositiveOrZero @Digits(integer = 10, fraction = 2) java.math.BigDecimal paid,
                       @NotEmpty List<@Valid BillItem> items) {}

    private final BillRepository bills;

    BillController(BillRepository bills) { this.bills = bills; }

    @GetMapping
    List<Bill> list() {
        return bills.findAllByOrderByBillDateDescIdDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Bill add(@Valid @RequestBody BillRequest req) {
        return save(new Bill(), nextBillNo(), req);
    }

    @PutMapping("/{id}")
    Bill edit(@PathVariable Long id, @Valid @RequestBody BillRequest req) {
        Bill bill = find(id);
        return save(bill, bill.getBillNo(), req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        bills.delete(find(id));
    }

    private Bill find(Long id) {
        return bills.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // Skips numbers already used by bills that were typed in by hand.
    private String nextBillNo() {
        String number;
        do {
            number = String.format("%06d", bills.nextNumber());
        } while (bills.findByBillNo(number).isPresent());
        return number;
    }

    private Bill save(Bill bill, String number, BillRequest req) {
        bill.update(number, req.billDate(), req.clientName(), req.payMethod(), req.note(), req.items(), req.paid());
        if (bill.getPaid().compareTo(bill.getTotal()) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return bills.save(bill);
    }
}
