package com.example.services;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.entities.CartItem;
import com.example.entities.Order;
import com.example.entities.OrderItem;
import com.example.entities.OrderStatus;
import com.example.entities.Product;
import com.example.repositories.CartRepository;
import com.example.repositories.OrderItemRepository;
import com.example.repositories.OrderRepository;
import com.example.repositories.ProductRepository;
import com.razorpay.RazorpayClient;

@Service
public class PaymentService {

    @Value("${razorpay.key_id}")
    private String razorpayKeyId;

    @Value("${razorpay.key_secret}")
    private String razorpayKeySecret;

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public PaymentService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartRepository cartRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }

    // Create Razorpay order using the logged-in user's database cart
    @Transactional
    public Map<String, Object> createOrder(Integer userId) throws Exception {

        List<CartItem> cartItems =
                cartRepository.findCartItemWithProductDetails(userId);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;

        // Calculate amount using prices stored in MySQL
        for (CartItem cartItem : cartItems) {

            Product product = productRepository.findById(cartItem.getProduct_id())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (cartItem.getQuantity() == null || cartItem.getQuantity() <= 0) {
                throw new RuntimeException("Invalid product quantity");
            }

            if (product.getStock() == null ||
                    product.getStock() < cartItem.getQuantity()) {
                throw new RuntimeException(
                        "Insufficient stock for product: " + product.getName());
            }

            BigDecimal itemTotal = product.getPrice().multiply(
                    BigDecimal.valueOf(cartItem.getQuantity()));

            totalAmount = totalAmount.add(itemTotal);
        }

        // Razorpay accepts amount in paise
        long amountInPaise = totalAmount
                .movePointRight(2)
                .longValueExact();

        RazorpayClient razorpayClient =
                new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

        com.razorpay.Order razorpayOrder =
                razorpayClient.orders.create(orderRequest);

        String razorpayOrderId = razorpayOrder.get("id");

        // Save order in MySQL
        Order order = new Order();
        order.setOrder_id(razorpayOrderId);
        order.setUser_id(userId);
        order.setTotal_amount(totalAmount);
        order.setStatus(OrderStatus.PENDING);
        order.setCreated_at(LocalDateTime.now());

        orderRepository.save(order);

        // Save product details as order items
        for (CartItem cartItem : cartItems) {

            Product product = productRepository.findById(cartItem.getProduct_id())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            BigDecimal itemTotal = product.getPrice().multiply(
                    BigDecimal.valueOf(cartItem.getQuantity()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct_id(product.getProduct_id());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice_per_unit(product.getPrice());
            orderItem.setTotal_price(itemTotal);

            orderItemRepository.save(orderItem);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("razorpayOrderId", razorpayOrderId);
        response.put("amount", amountInPaise);
        response.put("currency", "INR");
        response.put("keyId", razorpayKeyId);

        return response;
    }

    // Verify payment and clear cart after successful verification
    @Transactional
    public boolean verifyPayment(
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature,
            Integer userId) {

        try {
            Order order = orderRepository.findById(razorpayOrderId)
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            // Confirm that this order belongs to the logged-in customer
            if (!order.getUser_id().equals(userId)) {
                return false;
            }

            if (order.getStatus() != OrderStatus.PENDING) {
                return false;
            }

            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", razorpayOrderId);
            attributes.put("razorpay_payment_id", razorpayPaymentId);
            attributes.put("razorpay_signature", razorpaySignature);

            boolean signatureValid =
                    com.razorpay.Utils.verifyPaymentSignature(
                            attributes, razorpayKeySecret);

            if (!signatureValid) {
                return false;
            }

            order.setStatus(OrderStatus.SUCCESS);
            order.setUpdated_at(LocalDateTime.now());
            orderRepository.save(order);

            cartRepository.deleteAllCartItemsByUserId(userId);

            return true;

        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}