package com.example.entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name="orders")
public class Order {


	@Id
    @Column(name="order_id")
   private String order_id;
   
    @Column(name="user_id", nullable=false)
    private Integer user_id;
    
    @Column(name="total_amount",nullable=false)
    private BigDecimal total_amount;
	
    @Enumerated(EnumType.STRING)
    @Column(name="status",nullable = false)
    private OrderStatus status;
    
    @Column(name="created_at",nullable = false,updatable = false)
    private LocalDateTime created_at;
    
    @Column(name="updated_at")
    private LocalDateTime updated_at;
    
    @OneToMany(mappedBy = "order",cascade = CascadeType.ALL,fetch = FetchType.LAZY)
    private List<OrderItem> orderItems;

    

    public Order() {
		super();
		// TODO Auto-generated constructor stub
	}
    
    

	public Order(String order_id, Integer user_id, BigDecimal total_amount, OrderStatus status,
			LocalDateTime created_at, LocalDateTime updated_at, List<OrderItem> orderItems) {
		super();
		this.order_id = order_id;
		this.user_id = user_id;
		this.total_amount = total_amount;
		this.status = status;
		this.created_at = created_at;
		this.updated_at = updated_at;
		this.orderItems = orderItems;
	}
    
	public String getOrder_id() {
		return order_id;
	}

	public void setOrder_id(String order_id) {
		this.order_id = order_id;
	}

	public Integer getUser_id() {
		return user_id;
	}

	public void setUser_id(Integer user_id) {
		this.user_id = user_id;
	}

	public BigDecimal getTotal_amount() {
		return total_amount;
	}

	public void setTotal_amount(BigDecimal total_amount) {
		this.total_amount = total_amount;
	}

	public OrderStatus getStatus() {
		return status;
	}

	public void setStatus(OrderStatus status) {
		this.status = status;
	}

	public LocalDateTime getCreated_at() {
		return created_at;
	}

	public void setCreated_at(LocalDateTime created_at) {
		this.created_at = created_at;
	}

	public LocalDateTime getUpdated_at() {
		return updated_at;
	}

	public void setUpdated_at(LocalDateTime updated_at) {
		this.updated_at = updated_at;
	}

	public List<OrderItem> getOrderItems() {
		return orderItems;
	}

	public void setOrderItems(List<OrderItem> orderItems) {
		this.orderItems = orderItems;
	}



	@Override
	public String toString() {
		return "Order [order_id=" + order_id + ", user_id=" + user_id + ", total_amount=" + total_amount + ", status="
				+ status + ", created_at=" + created_at + ", updated_at=" + updated_at + ", orderItems=" + orderItems
				+ "]";
	}
    
    
    
}
