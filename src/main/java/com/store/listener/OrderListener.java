package com.store.listener;

import com.store.payment.event.PaymentSuccessEvent;
import com.store.model.Invoice;
import com.store.repository.InvoiceRepository;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

/**
 * Listener to handle PaymentSuccessEvent and update the database.
 * Part of the main business logic (Order/Invoice management).
 */
@Component
public class OrderListener {

    private final InvoiceRepository invoiceRepository;

    public OrderListener(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    /**
     * Reacts to PaymentSuccessEvent to mark the invoice as checked out.
     */
    @EventListener
    @Transactional
    public void handlePaymentSuccess(PaymentSuccessEvent event) {
        int invoiceId = (int) event.getOrderId();
        Optional<Invoice> optionalInvoice = invoiceRepository.findById(invoiceId);

        if (optionalInvoice.isPresent()) {
            
            Invoice invoice = optionalInvoice.get();
            //invoice.setCheckedOut(true);
            invoice.setPaid(true    );
            invoiceRepository.save(invoice);
            System.out.println("OrderListener: Successfully updated Invoice #" + invoiceId + " to PAID.");
        } else {
            System.err.println("OrderListener: Failed to find Invoice #" + invoiceId + " for successful payment.");
        }
    }
}
