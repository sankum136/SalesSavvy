package com.examplesavvy.savvy_app.config;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RazorpayConfig {

    private final RazorpayProperties razorpayProperties;

    public RazorpayConfig(RazorpayProperties razorpayProperties) {
        this.razorpayProperties = razorpayProperties;
    }

    @Bean
    public RazorpayClient razorpayClient() throws RazorpayException {
        return new RazorpayClient(
                razorpayProperties.getKey().getId(),
                razorpayProperties.getKey().getSecret());
    }
}