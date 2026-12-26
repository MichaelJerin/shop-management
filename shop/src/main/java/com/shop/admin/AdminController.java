package com.shop.admin;

import com.shop.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.security.Principal;
import java.time.*;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    record TxnRequest(@NotNull Long categoryId,
                      @NotNull @Positive @Digits(integer = 8, fraction = 2) BigDecimal amount,
                      @NotNull LocalDate txnDate,
                      @Size(max = 255) String note) {}

    record Dashboard(LocalDate from, LocalDate to, BigDecimal income,
                     BigDecimal expense, BigDecimal net, List<Txn> transactions) {}

    private final TxnRepository txns;
    private final UserRepository users;
    private final CategoryRepository categories;

    AdminController(TxnRepository txns, UserRepository users,
                    CategoryRepository categories) {
        this.txns = txns;
        this.users = users;
        this.categories = categories;
    }

    @GetMapping("/dashboard")
    Dashboard dashboard(@RequestParam(defaultValue = "day") String period,
                        @RequestParam(required = false) LocalDate from,
                        @RequestParam(required = false) LocalDate to) {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        LocalDate end = "custom".equals(period) ? to : today;
        LocalDate start = switch (period) {
            case "day" -> today;
            case "week" -> today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case "month" -> today.withDayOfMonth(1);
            case "year" -> today.withDayOfYear(1);
            case "custom" -> from;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        };
        if (start == null || end == null || start.isAfter(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        BigDecimal income = txns.total(TxnType.INCOME, start, end);
        BigDecimal expense = txns.total(TxnType.EXPENSE, start, end);
        return new Dashboard(start, end, income, expense, income.subtract(expense),
                txns.findByTxnDateBetweenOrderByTxnDateDescIdDesc(start, end));
    }

    @PostMapping("/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    Txn add(@Valid @RequestBody TxnRequest req, Principal principal) {
        Long adminId = users.findByEmail(principal.getName()).orElseThrow().getId();
        return save(new Txn(adminId), req);
    }

    @PutMapping("/transactions/{id}")
    Txn edit(@PathVariable Long id, @Valid @RequestBody TxnRequest req) {
        return save(find(id), req);
    }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        txns.delete(find(id));
    }

    private Txn find(Long id) {
        return txns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Txn save(Txn txn, TxnRequest req) {
        Category category = categories.findById(req.categoryId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST));
        txn.update(category, req.amount(), req.txnDate(), req.note());
        return txns.save(txn);
    }
}
