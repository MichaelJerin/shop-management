package com.shop.task;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByTaskDateBetweenOrderByTaskDateDescIdDesc(LocalDate from, LocalDate to);
}
