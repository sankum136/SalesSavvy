package com.examplesavvy.savvy_app.services;

import com.examplesavvy.savvy_app.dto.AuthenticationRequest;
import com.examplesavvy.savvy_app.dto.AuthenticationResponse;
import com.examplesavvy.savvy_app.dto.RegisterRequest;
import com.examplesavvy.savvy_app.entities.User;
import com.examplesavvy.savvy_app.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import com.examplesavvy.savvy_app.entities.Role;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Value("${app.admin.secret}")
    private String adminSecret;

    public AuthenticationService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthenticationResponse register(RegisterRequest request) {
        var user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        if (request.getRole() == Role.ADMIN) {
            if (request.getAdminSecret() == null || !request.getAdminSecret().equals(adminSecret)) {
                throw new RuntimeException("Invalid Admin Secret Code");
            }
        }

        user.setRole(request.getRole());
        userRepository.save(user);
        var jwtToken = jwtService.generateToken(user);
        return new AuthenticationResponse(jwtToken, user.getName(), user.getId(), user.getRole().name());
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));
        var user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();
        var jwtToken = jwtService.generateToken(user);
        return new AuthenticationResponse(jwtToken, user.getName(), user.getId(), user.getRole().name());
    }

    public ResponseEntity<Map<String, String>> logout(HttpServletRequest request, HttpServletResponse response) {
        try {
            Cookie cookie = new Cookie("authToken", "null");
            cookie.setMaxAge(0);
            cookie.setPath("/");
            response.addCookie(cookie);
            Map<String, String> responseBody = new HashMap<>();
            responseBody.put("Message", "Logout successfully");
            return ResponseEntity.ok(responseBody);

        } catch (Exception e) {
            Map<String, String> responseBody = new HashMap<>();
            responseBody.put("Message", "Logout failed");
            return ResponseEntity.ok(responseBody);
        }
    }
}
