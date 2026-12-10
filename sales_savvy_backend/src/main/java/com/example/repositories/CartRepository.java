
package com.example.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.example.entities.CartItem;

@Repository
public interface CartRepository extends JpaRepository<CartItem, Integer> {

    @Query("SELECT c FROM CartItem c WHERE c.user_id = :user_id")
    List<CartItem> findCartItemWithProductDetails(
            @Param("user_id") int user_id);

    @Query("SELECT c FROM CartItem c WHERE c.user_id = :user_id AND c.product_id = :product_id")
    Optional<CartItem> findByUser_idAndProduct_id(
            @Param("user_id") Integer user_id,
            @Param("product_id") Integer product_id);
    
    
    @Modifying
    @Transactional
    @Query("DELETE FROM CartItem c WHERE c.user_id = :user_id")
    int deleteAllCartItemsByUserId(@Param("user_id") Integer user_id);
}
