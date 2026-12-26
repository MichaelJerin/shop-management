package com.shop.work;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "work_entries")
public class WorkEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id", updatable = false)
    private Long userId;
    @Column(name = "work_date", updatable = false)
    private LocalDate workDate;
    private String title;
    private String description;
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;
    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    protected WorkEntry() {}

    public WorkEntry(Long userId, LocalDate workDate) {
        this.userId = userId;
        this.workDate = workDate;
    }

    public void update(String title, String description) {
        this.title = title;
        this.description = description;
    }

    public Long getId() { return id; }
    public LocalDate getWorkDate() { return workDate; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
}
