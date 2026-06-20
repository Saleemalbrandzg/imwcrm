import React from 'react';
import { Navigate } from 'react-router-dom';
import auth from '../services/auth.js';
import { jwtDecode } from "jwt-decode";
import PasswordCreation from './passwordCreation.jsx';

const PasswordWrapper = () => {
    const token = auth.getUser();
    let decoded = "";
    if (token) {
        decoded = jwtDecode(token);
    }

    // Check if `decoded` has a value and the user is trying to access `/login`
    if (decoded) {
        return <Navigate to="/" />;
    }

    // If `storedEmail` is present, show `OTPForm`
    if (!decoded) {
        return <Navigate to="/PasswordOTP" />;
    }

    // If `storedEmail` is not present, redirect to login page
    return <PasswordCreation />;
};

export default PasswordWrapper;
