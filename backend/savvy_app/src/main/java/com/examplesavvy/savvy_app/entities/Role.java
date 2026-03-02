package com.examplesavvy.savvy_app.entities;

public enum Role {
    ADMIN,
    USER;

    @Override
    public String toString() {
        return name();
    }
}
