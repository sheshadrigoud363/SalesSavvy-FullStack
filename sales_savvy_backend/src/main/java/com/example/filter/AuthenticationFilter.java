
package com.example.filter;

import com.example.entities.Role;
import com.example.entities.User;
import com.example.repositories.UserRepository;
import com.example.services.AuthService;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Arrays;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@WebFilter(urlPatterns = {"/api/*", "/admin/*"})
@Component
public class AuthenticationFilter implements Filter {

    private static final Logger logger =
            LoggerFactory.getLogger(AuthenticationFilter.class);

    private final AuthService authService;
    private final UserRepository userRepository;

    private static final String ALLOWED_ORIGIN =
            "http://localhost:5173";

    private static final String[] UNAUTHENTICATED_PATHS = {
            "/api/users/register",
            "/api/auth/login"
    };

    public AuthenticationFilter(
            AuthService authService,
            UserRepository userRepository) {

        this.authService = authService;
        this.userRepository = userRepository;

        System.out.println("Authentication Filter Started.");
    }

    @Override
    public void doFilter(
            ServletRequest request,
            ServletResponse response,
            FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest =
                (HttpServletRequest) request;

        HttpServletResponse httpResponse =
                (HttpServletResponse) response;

        try {

            // Add CORS headers to every request
            setCORSHeaders(httpRequest, httpResponse);

            String requestURI = httpRequest.getRequestURI();

            logger.info("Request URI: {}", requestURI);

            // Handle OPTIONS preflight requests
            if ("OPTIONS".equalsIgnoreCase(httpRequest.getMethod())) {
                httpResponse.setStatus(HttpServletResponse.SC_OK);
                return;
            }

            // Allow unauthenticated paths
            if (Arrays.asList(UNAUTHENTICATED_PATHS)
                    .contains(requestURI)) {

                chain.doFilter(request, response);
                return;
            }

            // Extract authentication token
            String token = getAuthTokenFromCookies(httpRequest);

            if (token == null || !authService.validateToken(token)) {

                sendErrorResponse(
                        httpResponse,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Unauthorized: Invalid or missing token"
                );

                return;
            }

            // Extract username
            String username = authService.extractUsername(token);

            Optional<User> userOptional =
                    userRepository.findByUsername(username);

            if (userOptional.isEmpty()) {

                sendErrorResponse(
                        httpResponse,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Unauthorized: User not found"
                );

                return;
            }

            // Get authenticated user and role
            User authenticatedUser = userOptional.get();

            Role role = authenticatedUser.getRole();

            logger.info(
                    "Authenticated User: {}, Role: {}",
                    authenticatedUser.getUsername(),
                    role
            );

            // Admin access control
            if (requestURI.startsWith("/admin/")
                    && role != Role.ADMIN) {

                sendErrorResponse(
                        httpResponse,
                        HttpServletResponse.SC_FORBIDDEN,
                        "Forbidden: Admin access required"
                );

                return;
            }

            // Customer access control
            if (requestURI.startsWith("/api/")
                    && role != Role.CUSTOMER) {

                sendErrorResponse(
                        httpResponse,
                        HttpServletResponse.SC_FORBIDDEN,
                        "Forbidden: Customer access required"
                );

                return;
            }

            // Attach authenticated user to request
            httpRequest.setAttribute(
                    "authenticatedUser",
                    authenticatedUser
            );

            chain.doFilter(request, response);

        } catch (Exception e) {

            logger.error(
                    "Unexpected error in AuthenticationFilter",
                    e
            );

            if (!httpResponse.isCommitted()) {
                sendErrorResponse(
                        httpResponse,
                        HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                        "Internal server error"
                );
            }
        }
    }

    // CORS Configuration
    private void setCORSHeaders(
            HttpServletRequest request,
            HttpServletResponse response) {

        String origin = request.getHeader("Origin");

        if (ALLOWED_ORIGIN.equals(origin)) {

            response.setHeader(
                    "Access-Control-Allow-Origin",
                    ALLOWED_ORIGIN
            );

            response.setHeader(
                    "Access-Control-Allow-Credentials",
                    "true"
            );

            response.setHeader(
                    "Access-Control-Allow-Methods",
                    "GET, POST, PUT, DELETE, OPTIONS"
            );

            String requestedHeaders =
                    request.getHeader("Access-Control-Request-Headers");

            response.setHeader(
                    "Access-Control-Allow-Headers",
                    requestedHeaders != null
                            ? requestedHeaders
                            : "Content-Type, Authorization"
            );

            response.setHeader(
                    "Access-Control-Max-Age",
                    "3600"
            );

            response.setHeader("Vary", "Origin");
        }
    }

    // Error Response
    private void sendErrorResponse(
            HttpServletResponse response,
            int statusCode,
            String message) throws IOException {

        response.setStatus(statusCode);
        response.setContentType("text/plain");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(message);
    }

    // Get Auth Token from Cookie
    private String getAuthTokenFromCookies(
            HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies != null) {

            return Arrays.stream(cookies)
                    .filter(cookie ->
                            "authToken".equals(cookie.getName()))
                    .map(Cookie::getValue)
                    .findFirst()
                    .orElse(null);
        }

        return null;
    }
}
