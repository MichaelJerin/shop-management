package com.shop.task;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/tasks")
public class TaskController {
    private final TaskRepository repo;

    TaskController(TaskRepository repo) { this.repo = repo; }

    @GetMapping
    List<Task> list(@RequestParam LocalDate from, @RequestParam LocalDate to) {
        return repo.findByTaskDateBetweenOrderByTaskDateDescIdDesc(from, to);
    }

    @PostMapping
    Task add(@Valid @RequestBody Task body) {
        body.id = null;
        return repo.save(body);
    }

    @PutMapping("/{id}")
    Task edit(@PathVariable Long id, @Valid @RequestBody Task body) {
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
