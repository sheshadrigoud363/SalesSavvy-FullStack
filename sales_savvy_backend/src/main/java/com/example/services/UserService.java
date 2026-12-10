package com.example.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.entities.User;
import com.example.repositories.UserRepository;

@Service
public class UserService {
	

	private final UserRepository userRepository;
	private final BCryptPasswordEncoder passwordEncoder;
	
	
    @Autowired
	public UserService(UserRepository userRepository) {
		super();
		this.userRepository = userRepository;
		this.passwordEncoder=new BCryptPasswordEncoder();
	}



	public User registerUser(User user) {
		
	  if(userRepository.findByUsername(user.getUsername()).isPresent()) {
		  throw new RuntimeException("username is alredy taken");
		  
	  }
	  if(userRepository.findByEmail(user.getEmail()).isPresent()) {
		  throw new RuntimeException("email is already registered");
	  }
		
	  user.setPassword(passwordEncoder.encode(user.getPassword()));
	  
	  return userRepository.save(user);
		
	}

}
