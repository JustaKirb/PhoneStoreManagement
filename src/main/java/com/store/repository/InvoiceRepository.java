package com.store.repository;

import com.store.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByUserId(int userId);
    List<Invoice> findByCheckedOut(boolean checkedOut);
}
