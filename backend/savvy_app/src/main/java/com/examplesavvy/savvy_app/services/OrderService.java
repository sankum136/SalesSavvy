package com.examplesavvy.savvy_app.services;

import com.examplesavvy.savvy_app.dto.RazorpayOrderResponse;
import com.examplesavvy.savvy_app.entities.Order;
import com.razorpay.RazorpayException;

import java.util.List;

public interface OrderService {
    RazorpayOrderResponse createOrder(Long userId) throws RazorpayException;

    List<Order> getOrdersByUserId(Long userId);

    boolean verifyAndCompleteOrder(String orderId, String paymentId, String signature);
}
