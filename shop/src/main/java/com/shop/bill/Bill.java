package com.shop.bill;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bills")
public class Bill {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "bill_no")
    private String billNo;
    @Column(name = "bill_date")
    private LocalDate billDate;
    @Column(name = "client_name")
    private String clientName;
    @Column(name = "pay_method")
    private String payMethod;
    private String note;
    private BigDecimal paid;
    private BigDecimal total;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "bill_items", joinColumns = @JoinColumn(name = "bill_id"))
    @OrderColumn(name = "position")
    private List<BillItem> items = new ArrayList<>();

    public void update(String billNo, LocalDate billDate, String clientName,
                       String payMethod, String note, List<BillItem> newItems, BigDecimal paidNow) {
        this.billNo = billNo;
        this.billDate = billDate;
        this.clientName = clientName;
        this.payMethod = payMethod;
        this.note = note;
        items.clear();
        newItems.forEach(i -> items.add(i.withAmount()));
        total = items.stream().map(BillItem::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        paid = paidNow == null ? total : paidNow; // nothing entered means paid in full
    }

    public Long getId() { return id; }
    public String getBillNo() { return billNo; }
    public LocalDate getBillDate() { return billDate; }
    public String getClientName() { return clientName; }
    public String getPayMethod() { return payMethod; }
    public BigDecimal getPaid() { return paid == null ? total : paid; }
    public String getNote() { return note; }
    public BigDecimal getTotal() { return total; }
    public List<BillItem> getItems() { return items; }
}
