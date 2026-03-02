import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');

    if (!token) {
        // User not logged in, redirect to login page
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && userRole !== 'ADMIN') {
        // User is not an admin but trying to access an admin-only page
        return <Navigate to="/products" replace />;
    }

    return children;
};

export default ProtectedRoute;
