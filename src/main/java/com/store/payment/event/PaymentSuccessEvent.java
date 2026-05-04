package com.store.payment.event;

/**
 * Event-Driven Architecture: DTO for successful payments.
 * This class is decoupled from the main project logic.
 */
public class PaymentSuccessEvent {
    private final long orderId;
    private final double amount;
    private final String transactionId;

    public PaymentSuccessEvent(long orderId, double amount, String transactionId) {
        this.orderId = orderId;
        this.amount = amount;
        this.transactionId = transactionId;
    }

    public long getOrderId() {
        return orderId;
    }

    public double getAmount() {
        return amount;
    }

    public String getTransactionId() {
        return transactionId;
    }
}
