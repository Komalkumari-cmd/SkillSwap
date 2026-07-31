package com.skillswap.server.controller;

import com.skillswap.server.dto.LoginRequest;
import com.skillswap.server.dto.LoginResponse;
import com.skillswap.server.dto.UserDTO;
import com.skillswap.server.security.JwtTokenProvider;
import com.skillswap.server.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class AuthController {

    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        try {
            log.info("Login attempt for: {}", request.getEmail());
            
            // Get user from database
            UserDTO user = userService.getUserByEmail(request.getEmail());
            log.info("User found: {}", user.getEmail());
            
            // Verify password
            String storedPassword = user.getPassword();
            boolean passwordMatches = passwordEncoder.matches(request.getPassword(), storedPassword);
            log.info("Password matches: {}", passwordMatches);

            if (Boolean.FALSE.equals(user.getActive())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(LoginResponse.builder()
                        .token(null)
                        .user(null)
                        .message("Account is deactivated")
                        .build());
            }
            
            if (!passwordMatches) {
                log.warn("Password mismatch for user: {}", request.getEmail());
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(LoginResponse.builder()
                        .token(null)
                        .user(null)
                        .message("Invalid credentials")
                        .build());
            }
            
            // Generate JWT token
            String token = jwtTokenProvider.generateToken(user.getEmail(), user.getId(), user.getRole());
            
            // Remove password from response
            user.setPassword(null);
            
            log.info("Login successful for: {}", request.getEmail());
            return ResponseEntity.ok(LoginResponse.builder()
                .token(token)
                .user(user)
                .message("Login successful")
                .build());
        } catch (RuntimeException e) {
            log.error("Login error: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(LoginResponse.builder()
                    .token(null)
                    .user(null)
                    .message("Invalid credentials")
                    .build());
        }
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody UserDTO userDTO) {
        try {
            // Check if user already exists
            if (userService.userExists(userDTO.getEmail())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(LoginResponse.builder()
                        .token(null)
                        .user(null)
                        .message("Email already registered")
                        .build());
            }
            
            // Set default role if not provided
            if (userDTO.getRole() == null || userDTO.getRole().isEmpty()) {
                userDTO.setRole("STUDENT");
            }
            
            // Create user
            UserDTO newUser = userService.createUser(userDTO);
            
            // Generate token
            String token = jwtTokenProvider.generateToken(newUser.getEmail(), newUser.getId(), newUser.getRole());
            
            // Remove password from response
            newUser.setPassword(null);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(LoginResponse.builder()
                    .token(token)
                    .user(newUser)
                    .message("Registration successful")
                    .build());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(LoginResponse.builder()
                    .token(null)
                    .user(null)
                    .message(e.getMessage())
                    .build());
        }
    }
}
