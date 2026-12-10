
package com.example.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.entities.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    @Query("SELECT p FROM Product p WHERE p.category.category_id = :category_id")
    List<Product> findProductsByCategoryId(@Param("category_id") Integer category_id);

    @Query("SELECT p.category.category_name FROM Product p WHERE p.product_id = :product_id")
    String findCategoryNameByProductId(@Param("product_id") int product_id);

}
