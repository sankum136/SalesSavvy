package com.examplesavvy.savvy_app.services;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import com.examplesavvy.savvy_app.entities.CartItem;
import com.examplesavvy.savvy_app.entities.User;
import com.examplesavvy.savvy_app.entities.Product;
import com.examplesavvy.savvy_app.repositories.CartItemRepository;
import com.examplesavvy.savvy_app.repositories.UserRepository;
import com.examplesavvy.savvy_app.repositories.ProductRepository;

@Service
@Transactional
public class CartService {

    @Autowired
    private CartItemRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public void addToCart(Long userId, Long productId, int quantity) {

        Optional<CartItem> existingCartItem = cartRepository.findByUser_IdAndProduct_Id(userId, productId);

        if (existingCartItem.isPresent()) {
            CartItem cartItem = existingCartItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
            cartItem.setTotal(cartItem.getPrice().multiply(new BigDecimal(cartItem.getQuantity())));
            cartRepository.save(cartItem);
        } else {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            CartItem cartItem = new CartItem();
            cartItem.setUser(user);
            cartItem.setProduct(product);
            cartItem.setQuantity(quantity);
            cartItem.setPrice(product.getPrice());
            cartItem.setTotal(product.getPrice().multiply(new BigDecimal(quantity)));
            cartRepository.save(cartItem);
        }
    }

    // get cart items by user id
    public List<CartItem> getCartItems(Long userId) {
        return cartRepository.findByUser_Id(userId);
    }

    // update cart item quantity
    public void updateCartItemQuantity(Long userId, Long productId, int quantity) {
        Optional<CartItem> existingCartItem = cartRepository.findByUser_IdAndProduct_Id(userId, productId);
        if (existingCartItem.isPresent()) {
            CartItem cartItem = existingCartItem.get();
            cartItem.setQuantity(quantity);
            cartItem.setTotal(cartItem.getPrice().multiply(new BigDecimal(quantity)));
            cartRepository.save(cartItem);
        }
    }

    // remove cart item
    public void removeCartItem(Long userId, Long productId) {
        cartRepository.deleteByUser_IdAndProduct_Id(userId, productId);
    }

    // get cart total
    public BigDecimal getCartTotal(Long userId) {
        List<CartItem> cartItems = cartRepository.findByUser_Id(userId);
        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : cartItems) {
            total = total.add(cartItem.getPrice().multiply(new BigDecimal(cartItem.getQuantity())));
        }
        return total;
    }

    public void clearCart(Long userId) {
        cartRepository.deleteByUser_Id(userId);
    }

}
