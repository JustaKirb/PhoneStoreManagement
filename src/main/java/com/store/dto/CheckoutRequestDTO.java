package com.store.dto;

import java.util.List;

public class CheckoutRequestDTO {
    private int userId;
    private double totalPrice;
    private List<CartItemDTO> items;

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }
    
    public double getTotalPrice() { return totalPrice; }
    public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }
    
    public List<CartItemDTO> getItems() { return items; }
    public void setItems(List<CartItemDTO> items) { this.items = items; }
}
