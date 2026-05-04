package com.store.payment.component;

import com.store.payment.event.PaymentSuccessEvent;

import java.util.regex.Matcher;

import java.util.regex.Pattern;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

/**
 * Handles SePay QR generation and publishes events.
 * Fully decoupled from business logic.
 */
@Component
public class SePayComponent {

    private final ApplicationEventPublisher eventPublisher;

    @org.springframework.beans.factory.annotation.Value("${sepay.bank-account}")
    private String bankAccount;

    @org.springframework.beans.factory.annotation.Value("${sepay.bank-name}")
    private String bankName;

    public SePayComponent(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    /**
     * Tạo link ảnh QR VietQR theo chuẩn SePay
     */
    public String createPaymentLink(long orderId, long amount) {
        // Nội dung chuyển khoản: DH + mã đơn (để SePay quét được mã này)
        String description = "DH" + orderId;

        // Link template của SePay (tự động tạo QR có sẵn số tiền và lời nhắn)
        return String.format("https://qr.sepay.vn/img?acc=%s&bank=%s&amount=%d&des=%s",
                bankAccount, bankName, amount, description);
    }

    /**
     * Hàm này sẽ được gọi từ Webhook Controller khi SePay báo có tiền về
     */
    public void confirmPayment(String content, double amount, String transactionId) {
        // 1. Trích xuất orderId từ nội dung chuyển khoản (Ví dụ: "DH550" -> 550)
        try {
            // Regex tìm cụm "DH" theo sau là các chữ số, kết thúc bằng dấu "-"
            // Cấu trúc: DH(\d+)-
            Pattern pattern = Pattern.compile("DH(\\d+)-");
            Matcher matcher = pattern.matcher(content);

            if (matcher.find()) {
                // Lấy nội dung trong ngoặc đơn thứ nhất (chỉ lấy phần số)
                String orderIdStr = matcher.group(1);
                long orderId = Long.parseLong(orderIdStr);

                System.out.println("SePayComponent: Đã trích xuất được ID đơn hàng: " + orderId);

                // 2. Bắn sự kiện ra toàn hệ thống
                PaymentSuccessEvent event = new PaymentSuccessEvent(orderId, amount, transactionId);
                eventPublisher.publishEvent(event);
            } else {
                System.err.println("SePayComponent: Không tìm thấy mã đơn hàng DH...- trong nội dung: " + content);
            }

        } catch (Exception e) {
            System.err.println("SePayComponent: Lỗi xử lý nội dung chuyển khoản: " + e.getMessage());
        }

    }
}