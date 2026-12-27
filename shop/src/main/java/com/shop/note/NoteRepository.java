package com.shop.note;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByNoteDateBetweenOrderByNoteDateDescIdDesc(LocalDate from, LocalDate to);
}
