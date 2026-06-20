import React from 'react';
import { Navigate } from 'react-router-dom';
import auth from '../services/auth.js';
import { jwtDecode } from "jwt-decode";
import Login from './login.jsx';

const LoginWrapper = () => {
    const token = auth.getUser();
    let decoded = "";
    if (token) {
        decoded = jwtDecode(token);
    }
    const storedEmail = localStorage.getItem('email');

    // Check if `decoded` has a value and the user is trying to access `/login`
    if (decoded) {
        return <Navigate to="/" />;
    }

    // If `storedEmail` is present, show `OTPForm`
    if (storedEmail && !decoded) {
        return <Navigate to="/OTP" />;
    }

    // If `storedEmail` is not present, redirect to login page
    return <Login />;
};

export default LoginWrapper;
