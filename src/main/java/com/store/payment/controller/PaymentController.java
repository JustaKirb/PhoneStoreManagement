package com.store.payment.controller;

import com.store.payment.component.SePayComponent;
import com.store.payment.dto.SePayWebhookRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for payment operations.
 * Handles the webhook callback from SePay.
 */
@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    private final SePayComponent sePayComponent;

    public PaymentController(SePayComponent sePayComponent) {
        this.sePayComponent = sePayComponent;
    }

    /**
     * Webhook endpoint called by SePay upon successful transfer.
     */
    @PostMapping("/sepay-webhook")
    public ResponseEntity<String> handleSePayWebhook(@RequestBody SePayWebhookRequest request) {
        System.out.println("PaymentController: Received SePay Webhook - " + request.getContent());

        // Process the payment through the component
        sePayComponent.confirmPayment(
                request.getContent(),
                request.getTransferAmount(),
                request.getId());

        // Return 200 OK to SePay
        return ResponseEntity.ok("Webhook received and processed");
    }

    // Thêm vào PaymentController.java
    @GetMapping("/get-qr-link/{orderId}/{total}")
    public ResponseEntity<String> getQrLink(@PathVariable long orderId, @PathVariable long total) {
        // Gọi SePayComponent để tạo link ảnh QR với số tiền thực tế từ Frontend gửi lên
        String qrLink = sePayComponent.createPaymentLink(orderId, total);

        return ResponseEntity.ok(qrLink);
    }
}
