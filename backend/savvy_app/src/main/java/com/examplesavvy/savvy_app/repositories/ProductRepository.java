package com.examplesavvy.savvy_app.repositories;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

import com.examplesavvy.savvy_app.entities.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByName(String name);

    List<Product> findByCategory(String category);

    List<Product> findByBrand(String brand);

    List<Product> findByColor(String color);

    List<Product> findBySize(String size);

    List<Product> findByMaterial(String material);

    List<Product> findByWarranty(String warranty);

    List<Product> findByReturnPolicy(String returnPolicy);

    List<Product> findByShippingPolicy(String shippingPolicy);

    List<Product> findByRefundPolicy(String refundPolicy);

    List<Product> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);

    List<Product> findByPriceLessThan(BigDecimal price);

    List<Product> findByPriceGreaterThan(BigDecimal price);

    List<Product> findByPriceLessThanEqual(BigDecimal price);

    List<Product> findByPriceGreaterThanEqual(BigDecimal price);

    List<Product> findByCategoryAndBrand(String category, String brand);
}
