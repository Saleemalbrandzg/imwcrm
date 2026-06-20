import React from 'react';
import { Navigate } from 'react-router-dom';
import auth from '../services/auth.js';
import { jwtDecode } from "jwt-decode";

const AuthWrapper = ({ children }) => {
  const token = auth.getUser();
  let decoded = "";
  if (token) {
    decoded = jwtDecode(token);
  }

  // if (!decoded || !["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role)) {
  //   return <Navigate to="/login" />;
  // }

  if (!decoded) {
    return <Navigate to="/login" />;
  }
  return children;
};
export default AuthWrapper;