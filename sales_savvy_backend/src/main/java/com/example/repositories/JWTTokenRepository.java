
package com.example.repositories;



import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.entities.JWTToken;

import jakarta.transaction.Transactional;

@Repository
public interface JWTTokenRepository extends JpaRepository<JWTToken, Integer> {

    @Query("SELECT t FROM JWTToken t WHERE t.user.user_id = :user_id")
    JWTToken findByUserId(@Param("user_id") int user_id);

	Optional<JWTToken> findByToken(String token);
	
	
	//custom query to delete tokens by user id
	@Modifying
	@Transactional
	@Query("DELETE FROM JWTToken t WHERE t.user.user_id=:user_id")
	void deleteByUserId(@Param("user_id") int user_id);
	

}
