package com.store.model;

import jakarta.persistence.*;
import java.sql.Timestamp;

@Entity
@Table(name = "invoices")
public class Invoice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(name = "user_id", nullable = false)
    private int userId;

    @Column(name = "total_price", nullable = false)
    private double totalPrice;

    @Column(name = "purchase_date", insertable = false, updatable = false)
    private Timestamp purchaseDate;

    @Column(name = "checked_out")
    private boolean checkedOut;

    @Column(name = "is_paid") // them cot vao database voi gia tri mac dinh là false
    private boolean isPaid;

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }
    
    public double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }
    
    public Timestamp getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(Timestamp purchaseDate) { this.purchaseDate = purchaseDate; }
    
    public boolean isCheckedOut() { return checkedOut; }
    public void setCheckedOut(boolean checkedOut) { this.checkedOut = checkedOut; }

    public boolean isPaid() { return isPaid; } //
    public void setPaid(boolean paid) { this.isPaid = paid; }
}
