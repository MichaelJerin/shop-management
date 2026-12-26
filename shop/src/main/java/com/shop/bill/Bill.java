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
    private String description;
    @Column(name = "details_title")
    private String detailsTitle;
    private BigDecimal total;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "bill_items", joinColumns = @JoinColumn(name = "bill_id"))
    @OrderColumn(name = "position")
    private List<BillItem> items = new ArrayList<>();

    public void update(String billNo, LocalDate billDate, String clientName,
                       String description, String detailsTitle, List<BillItem> newItems) {
        this.billNo = billNo;
        this.billDate = billDate;
        this.clientName = clientName;
        this.description = description;
        this.detailsTitle = detailsTitle;
        items.clear();
        items.addAll(newItems);
        total = newItems.stream().map(BillItem::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public Long getId() { return id; }
    public String getBillNo() { return billNo; }
    public LocalDate getBillDate() { return billDate; }
    public String getClientName() { return clientName; }
    public String getDescription() { return description; }
    public String getDetailsTitle() { return detailsTitle; }
    public BigDecimal getTotal() { return total; }
    public List<BillItem> getItems() { return items; }
}
