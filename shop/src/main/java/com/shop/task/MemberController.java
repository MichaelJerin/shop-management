package com.shop.task;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/members")
public class MemberController {
    private final MemberRepository repo;

    MemberController(MemberRepository repo) { this.repo = repo; }

    @GetMapping
    List<Member> list() {
        return repo.findAllByOrderByName();
    }

    @PostMapping
    Member add(@Valid @RequestBody Member body) {
        body.id = null;
        return repo.save(body);
    }

    @PutMapping("/{id}")
    Member edit(@PathVariable Long id, @Valid @RequestBody Member body) {
        check(id);
        body.id = id;
        return repo.save(body);
    }

    @DeleteMapping("/{id}")
    void delete(@PathVariable Long id) {
        check(id);
        try {
            repo.deleteById(id);
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    private void check(Long id) {
        if (!repo.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
}
