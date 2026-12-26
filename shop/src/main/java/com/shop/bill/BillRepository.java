package com.shop.bill;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BillRepository extends JpaRepository<Bill, Long> {
    List<Bill> findAllByOrderByBillDateDescIdDesc();
    Optional<Bill> findByBillNo(String billNo);

    @Query(value = "SELECT nextval('bill_no_seq')", nativeQuery = true)
    long nextNumber();
}
