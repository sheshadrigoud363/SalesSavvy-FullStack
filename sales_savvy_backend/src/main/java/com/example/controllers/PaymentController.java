package com.example.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.entities.User;
import com.example.services.PaymentService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequestMapping("/api/payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create")
    public ResponseEntity<?> createPaymentOrder(HttpServletRequest request) {

        try {
            User user = (User) request.getAttribute("authenticatedUser");

            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            Map<String, Object> response =
                    paymentService.createOrder(user.getUser_id());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<String> verifyPayment(
            @RequestBody Map<String, String> requestBody,
            HttpServletRequest request) {

        try {
            User user = (User) request.getAttribute("authenticatedUser");

            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("User not authenticated");
            }

            String razorpayOrderId =
                    requestBody.get("razorpayOrderId");

            String razorpayPaymentId =
                    requestBody.get("razorpayPaymentId");

            String razorpaySignature =
                    requestBody.get("razorpaySignature");

            if (razorpayOrderId == null ||
                    razorpayPaymentId == null ||
                    razorpaySignature == null) {

                return ResponseEntity.badRequest()
                        .body("Payment details are missing");
            }

            boolean verified = paymentService.verifyPayment(
                    razorpayOrderId,
                    razorpayPaymentId,
                    razorpaySignature,
                    user.getUser_id());

            if (verified) {
                return ResponseEntity.ok("Payment verified successfully");
            }

            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Payment verification failed");

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error verifying payment");
        }
    }
}