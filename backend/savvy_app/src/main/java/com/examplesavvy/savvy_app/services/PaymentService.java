package com.examplesavvy.savvy_app.services;

import com.razorpay.RazorpayException;

import java.math.BigDecimal;

public interface PaymentService {
    String createRazorpayOrder(BigDecimal amount) throws RazorpayException;

    boolean verifyPayment(String orderId, String paymentId, String signature);
}
