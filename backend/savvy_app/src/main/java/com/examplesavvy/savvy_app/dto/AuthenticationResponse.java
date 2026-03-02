package com.examplesavvy.savvy_app.dto;

public class AuthenticationResponse {
    private String token;
    private String name;
    private Long userId;
    private String role;

    public AuthenticationResponse() {
    }

    public AuthenticationResponse(String token, String name, Long userId, String role) {
        this.token = token;
        this.name = name;
        this.userId = userId;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
