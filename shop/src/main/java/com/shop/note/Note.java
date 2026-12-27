package com.shop.note;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "notes")
public class Note {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @NotNull @Column(name = "note_date") public LocalDate noteDate;
    @NotBlank @Size(max = 150) public String title;
    @NotBlank @Size(max = 5000) public String content;
}
