package com.shop.admin;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface TxnRepository extends JpaRepository<Txn, Long> {
    List<Txn> findByTxnDateBetweenOrderByTxnDateDescIdDesc(LocalDate from, LocalDate to);

    boolean existsByCategoryId(Long categoryId);

    @Query("select coalesce(sum(t.amount), 0) from Txn t where t.category.type = :type and t.txnDate between :from and :to")
    BigDecimal total(TxnType type, LocalDate from, LocalDate to);
}
