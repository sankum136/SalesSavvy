package com.examplesavvy.savvy_app.repositories;

import com.examplesavvy.savvy_app.entities.Order;
import com.examplesavvy.savvy_app.entities.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, String> {

    // Find by Razorpay Order ID (Primary Key)
    Optional<Order> findByOrderId(String orderId);

    // Find all orders of a specific user
    List<Order> findByUserId(Long userId);

    // Find orders by status (PENDING, SUCCESS, FAILED)
    List<Order> findByStatus(OrderStatus status);

    // Find orders of user by status
    List<Order> findByUserIdAndStatus(Long userId, OrderStatus status);
}