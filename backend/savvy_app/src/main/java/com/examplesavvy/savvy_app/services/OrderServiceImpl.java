package com.examplesavvy.savvy_app.services;

import com.examplesavvy.savvy_app.config.RazorpayProperties;
import com.examplesavvy.savvy_app.dto.RazorpayOrderResponse;
import com.examplesavvy.savvy_app.entities.*;
import com.examplesavvy.savvy_app.repositories.OrderRepository;
import com.razorpay.RazorpayException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderServiceImpl implements OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartService cartService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private RazorpayProperties razorpayProperties;

    @Override
    @Transactional
    public RazorpayOrderResponse createOrder(Long userId) throws RazorpayException {
        List<CartItem> cartItems = cartService.getCartItems(userId);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        BigDecimal totalAmount = cartService.getCartTotal(userId);

        // Create Razorpay Order
        String razorpayOrderId = paymentService.createRazorpayOrder(totalAmount);

        // Create Order Entity
        Order order = Order.builder()
                .orderId(razorpayOrderId)
                .userId(userId)
                .totalAmount(totalAmount)
                .status(OrderStatus.PENDING)
                .build();

        List<OrderItem> orderItems = new ArrayList<>();
        for (CartItem item : cartItems) {
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .productId(item.getProduct().getId())
                    .quantity(item.getQuantity())
                    .pricePerUnit(item.getProduct().getPrice())
                    .totalPrice(item.getTotal())
                    .build();
            orderItems.add(orderItem);
        }

        order.setOrderItems(orderItems);
        orderRepository.save(order);

        return RazorpayOrderResponse.builder()
                .razorpayOrderId(razorpayOrderId)
                .amount(totalAmount)
                .currency("INR")
                .keyId(razorpayProperties.getKey().getId())
                .build();
    }

    @Override
    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    @Override
    @Transactional
    public boolean verifyAndCompleteOrder(String orderId, String paymentId, String signature) {
        boolean isValid = paymentService.verifyPayment(orderId, paymentId, signature);

        Order order = orderRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        if (isValid) {
            order.setStatus(OrderStatus.SUCCESS);
            orderRepository.save(order);
            // Clear cart after successful payment
            cartService.clearCart(order.getUserId());
            return true;
        } else {
            order.setStatus(OrderStatus.FAILED);
            orderRepository.save(order);
            return false;
        }
    }
}
