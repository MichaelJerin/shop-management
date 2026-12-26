package com.shop.admin;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "transactions")
public class Txn {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "category_id")
    private Category category;
    private BigDecimal amount;
    @Column(name = "txn_date")
    private LocalDate txnDate;
    private String note;
    @Column(name = "created_by", updatable = false)
    private Long createdBy;

    protected Txn() {}

    public Txn(Long createdBy) { this.createdBy = createdBy; }

    public void update(Category category, BigDecimal amount, LocalDate txnDate, String note) {
        this.category = category;
        this.amount = amount;
        this.txnDate = txnDate;
        this.note = note;
    }

    public Long getId() { return id; }
    public Category getCategory() { return category; }
    public BigDecimal getAmount() { return amount; }
    public LocalDate getTxnDate() { return txnDate; }
    public String getNote() { return note; }
}
