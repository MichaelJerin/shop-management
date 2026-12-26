package com.shop.admin;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Enumerated(EnumType.STRING)
    @Column(updatable = false)
    private TxnType type;
    private String name;

    protected Category() {}

    public Category(TxnType type, String name) {
        this.type = type;
        this.name = name;
    }

    public void rename(String name) { this.name = name; }

    public Long getId() { return id; }
    public TxnType getType() { return type; }
    public String getName() { return name; }
}
