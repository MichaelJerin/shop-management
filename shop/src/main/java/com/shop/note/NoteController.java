package com.shop.note;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/notes")
public class NoteController {
    private final NoteRepository repo;

    NoteController(NoteRepository repo) { this.repo = repo; }

    @GetMapping
    List<Note> list(@RequestParam LocalDate from, @RequestParam LocalDate to) {
        return repo.findByNoteDateBetweenOrderByNoteDateDescIdDesc(from, to);
    }

    @PostMapping
    Note add(@Valid @RequestBody Note body) {
        body.id = null;
        return repo.save(body);
    }

    @PutMapping("/{id}")
    Note edit(@PathVariable Long id, @Valid @RequestBody Note body) {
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
