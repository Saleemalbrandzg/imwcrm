import React, { useEffect } from 'react';
import auth from "../services/auth";
import http from '../services/httpService';

function Logout() {
    useEffect(() => {
        const handleLogout = async () => {
            // Get necessary data from localStorage
            const email = localStorage.getItem('email');
            const mobile = localStorage.getItem('mobile');
            const loginTime = localStorage.getItem('loginTime');
            const logoutTime = new Date().toISOString();

            // Perform logout and remove items from localStorage
            auth.logout();
            localStorage.removeItem('email');
            localStorage.removeItem('mobile');
            localStorage.removeItem('loginTime');
            localStorage.removeItem('otpCounter');
            localStorage.removeItem('otpEndTime');
            localStorage.removeItem('otpPasswordEndTime');
            localStorage.removeItem('otpPasswordEndTime');

            // Check if email and loginTime exist before making the post request
            if (email && loginTime) {
                try {
                    const response = await http.post("/userLoginSession", {
                        email: email,
                        loginTime: loginTime,
                        logoutTime: logoutTime
                    });
                    console.log("User session updated:", response);
                } catch (error) {
                    console.error("Error updating user session:", error);
                }
            } else {
                console.error("Email or loginTime not found in localStorage.");
            }

            // Redirect to the login page
            window.location = "/login";
        };

        handleLogout();
    }, []);

    return null;
}

export default Logout;
