package com.shop.admin;

import com.shop.user.UserRepository;
import com.shop.work.WorkEntryRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class WorkReportController {
    record Staff(Long id, String name, String email) {}

    private final WorkEntryRepository works;
    private final UserRepository users;

    WorkReportController(WorkEntryRepository works, UserRepository users) {
        this.works = works;
        this.users = users;
    }

    @GetMapping("/users")
    List<Staff> staff() {
        return users.findAll().stream()
            .filter(u -> "USER".equals(u.getRole()))
            .map(u -> new Staff(u.getId(), u.getName(), u.getEmail()))
            .toList();
    }

    @GetMapping("/works")
    List<WorkRow> report(@RequestParam(required = false) Long userId,
                         @RequestParam LocalDate from,
                         @RequestParam LocalDate to) {
        return works.report(userId, from, to);
    }
}
