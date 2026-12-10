package com.example.services;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.entities.OrderItem;
import com.example.entities.Product;
import com.example.entities.ProductImage;
import com.example.entities.User;
import com.example.repositories.OrderItemRepository;
import com.example.repositories.ProductImageRepository;
import com.example.repositories.ProductRepository;

@Service
public class OrderService {

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductImageRepository productImageRepository;

    /**
     * Fetches all successful orders for a given user and returns the required response format.
     *
     * @param user The authenticated user object.
     * @return A map containing the user's role, username, and ordered products.
     */
    public Map<String, Object> getOrdersForUser(User user) {

        // Fetch all successful order items for the user
        List<OrderItem> orderItems =
                orderItemRepository.findSuccessfulOrderItemsByUserId(user.getUser_id());

        // Prepare the response map
        Map<String, Object> response = new HashMap<>();
        response.put("username", user.getUsername());
        response.put("role", user.getRole()); // Directly use the role as it is an enum mapped to a string

        // Transform order items into a list of product details
        List<Map<String, Object>> products = new ArrayList<>();

        for (OrderItem item : orderItems) {

            Product product = productRepository.findById(item.getProduct_id()).orElse(null);

            if (product == null) {
                continue; // Skip if the product does not exist
            }

            // Fetch the product image (if available)
            List<ProductImage> images =
                    productImageRepository.findImagesByProductId(product.getProduct_id());

            String imageUrl = images.isEmpty() ? null : images.get(0).getImage_url();

            // Create a product details map
            Map<String, Object> productDetails = new HashMap<>();
            productDetails.put("order_id", item.getOrder().getOrder_id());
            productDetails.put("quantity", item.getQuantity());
            productDetails.put("total_price", item.getTotal_price());
            productDetails.put("image_url", imageUrl);
            productDetails.put("product_id", product.getProduct_id());
            productDetails.put("name", product.getName());
            productDetails.put("description", product.getDescription());
            productDetails.put("price_per_unit", item.getPrice_per_unit());

            products.add(productDetails);
        }

        // Add the products list to the response
        response.put("products", products);

        return response;
    }
}
