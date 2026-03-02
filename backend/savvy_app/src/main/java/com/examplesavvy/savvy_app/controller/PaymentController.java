package com.examplesavvy.savvy_app.controller;

import com.examplesavvy.savvy_app.dto.VerifyPaymentRequest;
import com.examplesavvy.savvy_app.services.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@Valid @RequestBody VerifyPaymentRequest request) {
        boolean isValid = orderService.verifyAndCompleteOrder(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature());

        if (isValid) {
            return ResponseEntity.ok("Payment verified and order completed");
        } else {
            return ResponseEntity.status(400).body("Payment verification failed");
        }
    }
}
