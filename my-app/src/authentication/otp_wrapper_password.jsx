import React from 'react';
import { Navigate } from 'react-router-dom';
import auth from '../services/auth.js';
import { jwtDecode } from "jwt-decode";
import PasswordOTP from './passwordOTP.jsx';

const OTPPasswordWrapper = () => {
  const token = auth.getUser();
  let decoded = "";
  if (token) {
    decoded = jwtDecode(token);
  }
  const storedMobile = localStorage.getItem('mobilePassword');
  const storedEmail = localStorage.getItem('email');

  // Check if `decoded` has a value and the user is trying to access `/OTP`
  if (decoded) {
    return <Navigate to="/" />;
  }

  // // If `storedEmail` is present, show `OTPForm`
  if (storedMobile && storedEmail === '') {
    return <PasswordOTP />;
  }

  // If `storedEmail` is not present, redirect to login page
  return <Navigate to="/login" />;
};

export default OTPPasswordWrapper;
