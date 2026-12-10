package com.example.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.entities.OrderItem;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Integer> {
	
	
	@Query("SELECT oi FROM OrderItem oi WHERE oi.order.order_id=:order_id")
	List<OrderItem> findByOrderId(String order_id);
	
	@Query("SELECT oi FROM OrderItem oi WHERE oi.order.user_id=:user_id AND oi.order.status='SUCCESS'")
	List<OrderItem> findSuccessfulOrderItemsByUserId(Integer user_id);

}
