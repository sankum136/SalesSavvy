package com.examplesavvy.savvy_app.repositories;

import com.examplesavvy.savvy_app.entities.OrderItem;
import com.examplesavvy.savvy_app.entities.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    // Find all items for a specific order
    List<OrderItem> findByOrder(Order order);

    // Find all items using orderId directly
    List<OrderItem> findByOrder_OrderId(String orderId);

    // Delete items by orderId (if needed)
    void deleteByOrder_OrderId(String orderId);
}