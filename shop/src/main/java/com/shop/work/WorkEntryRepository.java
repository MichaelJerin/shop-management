package com.shop.work;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WorkEntryRepository extends JpaRepository<WorkEntry, Long> {
    List<WorkEntry> findByUserIdAndWorkDateOrderById(Long userId, LocalDate workDate);
    Optional<WorkEntry> findByIdAndUserIdAndWorkDate(Long id, Long userId, LocalDate workDate);

    List<WorkEntry> findByUserIdOrderByWorkDateDescIdDesc(Long userId);

    @Query("select new com.shop.admin.WorkRow(w.workDate, u.id, u.name, u.email, w.title, w.description) "
            + "from WorkEntry w, User u where u.id = w.userId and w.workDate between :from and :to "
            + "and w.userId = coalesce(:userId, w.userId) order by w.workDate desc, u.name, w.id")
    List<com.shop.admin.WorkRow> report(Long userId, LocalDate from, LocalDate to);
}
