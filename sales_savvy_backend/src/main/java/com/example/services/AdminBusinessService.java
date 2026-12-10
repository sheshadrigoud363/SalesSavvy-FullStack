
package com.example.services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.example.entities.Order;
import com.example.entities.OrderItem;
import com.example.entities.OrderStatus;
import com.example.repositories.OrderItemRepository;
import com.example.repositories.OrderRepository;
import com.example.repositories.ProductRepository;

@Service
public class AdminBusinessService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;

    public AdminBusinessService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
    }

    // Monthly Business Report
    public Map<String, Object> calculateMonthlyBusiness(int month, int year) {

        List<Order> successfulOrders =
                orderRepository.findSuccessfulOrdersByMonthAndYear(month, year);

        return calculateBusinessMetrics(successfulOrders);
    }

    // Daily Business Report
    public Map<String, Object> calculateDailyBusiness(LocalDate date) {

        List<Order> successfulOrders =
                orderRepository.findSuccessfulOrdersByDate(date);

        return calculateBusinessMetrics(successfulOrders);
    }

    // Yearly Business Report
    public Map<String, Object> calculateYearlyBusiness(int year) {

        List<Order> successfulOrders =
                orderRepository.findSuccessfulOrdersByYear(year);

        return calculateBusinessMetrics(successfulOrders);
    }

    // Overall Business Report
    public Map<String, Object> calculateOverallBusiness() {

        List<Order> successfulOrders =
                orderRepository.findAllByStatus(OrderStatus.SUCCESS);

        BigDecimal totalBusiness =
                orderRepository.calculateOverallBusiness();

        Map<String, Object> response =
                calculateBusinessMetrics(successfulOrders);

        response.put(
                "totalBusiness",
                totalBusiness != null ? totalBusiness.doubleValue() : 0.0
        );

        return response;
    }

    // Common Business Metrics
    private Map<String, Object> calculateBusinessMetrics(List<Order> orders) {

        double totalRevenue = 0.0;

        Map<String, Integer> categorySales = new HashMap<>();

        for (Order order : orders) {

            totalRevenue += order.getTotal_amount().doubleValue();

            List<OrderItem> items =
                    orderItemRepository.findByOrderId(order.getOrder_id());

            for (OrderItem item : items) {

                String categoryName =
                        productRepository.findCategoryNameByProductId(
                                item.getProduct_id()
                        );

                categorySales.put(
                        categoryName,
                        categorySales.getOrDefault(categoryName, 0)
                                + item.getQuantity()
                );
            }
        }

        Map<String, Object> metrics = new HashMap<>();

        metrics.put("totalRevenue", totalRevenue);
        metrics.put("categorySales", categorySales);

        return metrics;
    }
}
