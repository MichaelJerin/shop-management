package com.shop.work;

import com.shop.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/works")
public class WorkController {
    record WorkRequest(@NotBlank @Size(max = 100) String title,
                       @Size(max = 500) String description) {}

    private static final ZoneId SHOP_ZONE = ZoneId.of("Asia/Kolkata");

    private final WorkEntryRepository works;
    private final UserRepository users;

    WorkController(WorkEntryRepository works, UserRepository users) {
        this.works = works;
        this.users = users;
    }

    @GetMapping
    List<WorkEntry> today(Principal principal) {
        return works.findByUserIdAndWorkDateOrderById(userId(principal), date());
    }

    @GetMapping("/history")
    List<WorkEntry> history(Principal principal) {
        return works.findByUserIdOrderByWorkDateDescIdDesc(userId(principal));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    WorkEntry add(@Valid @RequestBody WorkRequest req, Principal principal) {
        WorkEntry work = new WorkEntry(userId(principal), date());
        work.update(req.title(), req.description());
        return works.save(work);
    }

    @PutMapping("/{id}")
    WorkEntry edit(@PathVariable Long id, @Valid @RequestBody WorkRequest req, Principal principal) {
        WorkEntry work = own(id, principal);
        work.update(req.title(), req.description());
        return works.save(work);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id, Principal principal) {
        works.delete(own(id, principal));
    }

    private WorkEntry own(Long id, Principal principal) {
        return works.findByIdAndUserIdAndWorkDate(id, userId(principal), date())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Long userId(Principal principal) {
        return users.findByEmail(principal.getName()).orElseThrow().getId();
    }

    private LocalDate date() {
        return LocalDate.now(SHOP_ZONE);
    }
}
