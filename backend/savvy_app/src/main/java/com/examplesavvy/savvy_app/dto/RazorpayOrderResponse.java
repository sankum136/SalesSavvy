package com.examplesavvy.savvy_app.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RazorpayOrderResponse {

    private String razorpayOrderId;

    private BigDecimal amount;

    private String currency;

    private String keyId; // Razorpay public key (used in frontend)
}