
package com.example.services;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.entities.CartItem;
import com.example.entities.Product;
import com.example.entities.ProductImage;
import com.example.entities.User;
import com.example.repositories.CartRepository;
import com.example.repositories.ProductImageRepository;
import com.example.repositories.ProductRepository;
import com.example.repositories.UserRepository;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    // Add product to cart
    public String addToCart(Integer user_id, Integer product_id, Integer quantity) {

        User user = userRepository.findById(user_id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Product product = productRepository.findById(product_id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }

        Optional<CartItem> existingItem =
                cartRepository.findByUser_idAndProduct_id(user_id, product_id);

        if (existingItem.isPresent()) {

            CartItem cartItem = existingItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
            cartRepository.save(cartItem);

        } else {

            CartItem cartItem = new CartItem(user_id, product_id, quantity);
            cartRepository.save(cartItem);
        }

        return "Product added to cart successfully";
    }

    // Fetch cart items
    public Map<String, Object> getCartItems(int user_id) {

        List<CartItem> cartItems = cartRepository.findCartItemWithProductDetails(user_id);

        Map<String, Object> response = new HashMap<>();

        User user = userRepository.findById(user_id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        response.put("username", user.getUsername());
        response.put("role", user.getRole().toString());

        List<Map<String, Object>> products = new ArrayList<>();

        double overallTotalPrice = 0;

        for (CartItem cartItem : cartItems) {

            Map<String, Object> productDetails = new HashMap<>();

            Product product = productRepository.findById(cartItem.getProduct_id())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found"));

            List<ProductImage> productImages =
                    productImageRepository.findImagesByProductId(product.getProduct_id());

            String imageUrl = (productImages != null && !productImages.isEmpty())
                    ? productImages.get(0).getImage_url()
                    : "default-image-url";

            productDetails.put("productId", product.getProduct_id());
            productDetails.put("image_url", imageUrl);
            productDetails.put("name", product.getName());
            productDetails.put("description", product.getDescription());
            productDetails.put("price_per_unit", product.getPrice());
            productDetails.put("quantity", cartItem.getQuantity());

            double totalPrice =
                    cartItem.getQuantity() * product.getPrice().doubleValue();

            productDetails.put("total_price", totalPrice);

            products.add(productDetails);

            overallTotalPrice += totalPrice;
        }

        Map<String, Object> cart = new HashMap<>();

        cart.put("products", products);
        cart.put("overall_total_price", overallTotalPrice);

        response.put("cart", cart);

        return response;
    }

    // Remove product from cart
    public String removeFromCart(Integer user_id, Integer product_id) {

        Optional<CartItem> cartItem =
                cartRepository.findByUser_idAndProduct_id(user_id, product_id);

        if (cartItem.isEmpty()) {
            throw new IllegalArgumentException("Cart item not found");
        }

        cartRepository.delete(cartItem.get());

        return "Product removed from cart successfully";
    }
}
