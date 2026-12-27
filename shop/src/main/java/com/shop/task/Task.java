package com.shop.task;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "tasks")
public class Task {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @NotNull @ManyToOne(optional = false) @JoinColumn(name = "member_id") public Member member;
    @NotBlank @Size(max = 150) public String title;
    @Size(max = 500) public String details;
    @NotNull @Column(name = "task_date") public LocalDate taskDate;
    @NotNull @Pattern(regexp = "PENDING|IN_PROGRESS|DONE") public String status;
}
