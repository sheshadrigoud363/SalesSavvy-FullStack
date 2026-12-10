
package com.example.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.entities.User;
import com.example.services.CartService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    // Get authenticated user
    private User getAuthenticatedUser(HttpServletRequest request) {

        User user = (User) request.getAttribute("authenticatedUser");

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Please login first");
        }

        return user;
    }

    // Fetch cart items
    @GetMapping
    public ResponseEntity<Map<String, Object>> getCartItems(
            HttpServletRequest request) {

        User user = getAuthenticatedUser(request);

        Map<String, Object> cartItems =
                cartService.getCartItems(user.getUser_id());

        return ResponseEntity.ok(cartItems);
    }

    // Add product to cart
    @PostMapping("/add")
    public ResponseEntity<Map<String, String>> addToCart(
            @RequestBody Map<String, Integer> requestBody,
            HttpServletRequest request) {

        User user = getAuthenticatedUser(request);

        Integer product_id = requestBody.get("product_id");
        Integer quantity = requestBody.get("quantity");

        String message = cartService.addToCart(
                user.getUser_id(), product_id, quantity);

        return ResponseEntity.ok(Map.of("message", message));
    }

    // Remove product from cart
    @DeleteMapping("/{product_id}")
    public ResponseEntity<Map<String, String>> removeFromCart(
            @PathVariable Integer product_id,
            HttpServletRequest request) {

        User user = getAuthenticatedUser(request);

        String message = cartService.removeFromCart(
                user.getUser_id(), product_id);

        return ResponseEntity.ok(Map.of("message", message));
    }
}
