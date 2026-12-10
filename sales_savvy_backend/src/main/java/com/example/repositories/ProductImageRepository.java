
package com.example.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;

import com.example.entities.ProductImage;

public interface ProductImageRepository extends JpaRepository<ProductImage, Integer> {

    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.product_id = :product_id")
    List<ProductImage> findImagesByProductId(@Param("product_id") Integer product_id);

    @Modifying
    @Query("DELETE FROM ProductImage pi WHERE pi.product.product_id = :product_id")
    void deleteByProductId(@Param("product_id") Integer product_id);
}
