package com.examplesavvy.savvy_app.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.web.bind.annotation.*;
import com.examplesavvy.savvy_app.entities.CartItem;
import com.examplesavvy.savvy_app.services.CartService;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartController {
    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/add")
    public String addToCart(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam int quantity) {
        cartService.addToCart(userId, productId, quantity);
        return "product added to cart";
    }

    @GetMapping("/items")
    public List<CartItem> getCartItems(@RequestParam Long userId) {
        return cartService.getCartItems(userId);
    }

    @GetMapping("/update")
    public String updateCartItemQuantity(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam int quantity) {
        cartService.updateCartItemQuantity(userId, productId, quantity);
        return "cart item quantity updated";

    }

    @DeleteMapping("/remove")
    public String removeCartItem(
            @RequestParam Long userId,
            @RequestParam Long productId) {
        cartService.removeCartItem(userId, productId);
        return "cart item removed";
    }

    @GetMapping("/total")
    public BigDecimal getCartTotal(@RequestParam Long userId) {
        return cartService.getCartTotal(userId);
    }

}
