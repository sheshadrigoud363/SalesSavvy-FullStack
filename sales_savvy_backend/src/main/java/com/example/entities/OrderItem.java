package com.example.entities;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name="order_items")
public class OrderItem {

	

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;
	
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "order_id",nullable = false)
	private Order order;
	
	@Column(name = "product_id",nullable = false)
	private Integer product_id;
	
	@Column(name="quantity",nullable = false)
	private Integer quantity;
	
	@Column(name = "price_per_unit",nullable = false)
	private BigDecimal price_per_unit;
	
	@Column(name = "total_price",nullable = false)
	private BigDecimal total_price;
	
	public OrderItem() {
		super();
		// TODO Auto-generated constructor stub
	}

	public OrderItem(Integer id, Order order, Integer product_id, Integer quantity, BigDecimal price_per_unit,
			BigDecimal total_price) {
		super();
		this.id = id;
		this.order = order;
		this.product_id = product_id;
		this.quantity = quantity;
		this.price_per_unit = price_per_unit;
		this.total_price = total_price;
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public Order getOrder() {
		return order;
	}

	public void setOrder(Order order) {
		this.order = order;
	}

	public Integer getProduct_id() {
		return product_id;
	}

	public void setProduct_id(Integer product_id) {
		this.product_id = product_id;
	}

	public Integer getQuantity() {
		return quantity;
	}

	public void setQuantity(Integer quantity) {
		this.quantity = quantity;
	}

	public BigDecimal getPrice_per_unit() {
		return price_per_unit;
	}

	public void setPrice_per_unit(BigDecimal price_per_unit) {
		this.price_per_unit = price_per_unit;
	}

	public BigDecimal getTotal_price() {
		return total_price;
	}

	public void setTotal_price(BigDecimal total_price) {
		this.total_price = total_price;
	}

	@Override
	public String toString() {
		return "OrderItem [id=" + id + ", order=" + order + ", product_id=" + product_id + ", quantity=" + quantity
				+ ", price_per_unit=" + price_per_unit + ", total_price=" + total_price + "]";
	}
	
}
