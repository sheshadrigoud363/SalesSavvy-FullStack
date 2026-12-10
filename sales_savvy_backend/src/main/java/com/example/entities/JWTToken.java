package com.example.entities;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "jwt_tokens")
public class JWTToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Specifies that the tokenId will be auto-generated.
    private Integer tokenId;       // Stores the unique identifier for each token.

    @ManyToOne       // Establishes a Many-to-one relationship with the User entity.
    @JoinColumn(name = "user_id", nullable = false)    // Links the token to a specific user in the Users table.
    private User user;    // Represents the user associated with the token.

    @Column(nullable = false) // Ensures that the token cannot be null.
    private String token; // Stores the JWT token string.

    @Column(nullable = false) // Ensures that the expiration time cannot be null.
    private LocalDateTime expires_at; // Stores the expiration time of the token.

	public JWTToken() {
		super();
		// TODO Auto-generated constructor stub
	}

	public JWTToken(Integer tokenId, User user, String token, LocalDateTime expires_at) {
		super();
		this.tokenId = tokenId;
		this.user = user;
		this.token = token;
		this.expires_at = expires_at;
	}

	public JWTToken(User user, String token, LocalDateTime expires_at) {
		super();
		this.user = user;
		this.token = token;
		this.expires_at = expires_at;
	}

	public Integer getTokenId() {
		return tokenId;
	}

	public void setTokenId(Integer tokenId) {
		this.tokenId = tokenId;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
	}

	public String getToken() {
		return token;
	}

	public void setToken(String token) {
		this.token = token;
	}

	public LocalDateTime getExpires_at() {
		return expires_at;
	}

	public void setExpires_at(LocalDateTime expires_at) {
		this.expires_at = expires_at;
	}

	@Override
	public String toString() {
		return "JWTToken [tokenId=" + tokenId + ", user=" + user + ", token=" + token + ", expires_at=" + expires_at
				+ "]";
	}
    
    

}
