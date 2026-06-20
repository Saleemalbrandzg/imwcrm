import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import http from '../services/httpService';
import { useLocation } from 'react-router-dom';

const PasswordCreation = () => {
    const [formData, setFormData] = useState({
        password: "",
        confirm_password: "",
        user_mobile: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState({ password: false, confirm_password: false });

    const postData = async (url, obj) => {
        try {
            // Make the API call to save the password
            const response = await http.post(url, obj);
            if (response.status === 200) {
                localStorage.setItem('mobilePassword', formData.user_mobile);
                // swal("Success!", response.data.message, "success");
                navigate('/password_verification_OTP', { state: { password: formData.password } });
            } else {
                setError(response.data.message);
            }
        } catch (error) {
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error("Error response:", error.response);
                if (error.response.status === 400) {
                    setError(error.response.data.message);
                } else {
                    setError("An unexpected error occurred. Please try again.");
                }
            } else if (error.request) {
                // The request was made but no response was received
                console.error("Error request:", error.request);
                setError("No response received from the server. Please try again.");
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error("Error message:", error.message);
                setError("An error occurred. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const validateInput = (value) => {
        const mobileRegex = /^\+\d{1,3}\s?\d{10}$/; // Mobile with country code (e.g., +91 9876543210 or +919876543210)
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Standard email validation
    
        // Check if the input matches either the mobile or email format
        return mobileRegex.test(value) || emailRegex.test(value);
    }

    const handleSubmit = (event) => {
        event.preventDefault();
        setLoading(true);

        if (!validateInput(formData.user_mobile)) {
            setError("Please enter a valid email or mobile number with country code e.g., '+91XXXXXXXXXX'.");
            setLoading(false);
            return;
        }

        setError(""); // Clear previous error messages

        // Check if the passwords match
        if (formData.password !== formData.confirm_password) {
            setLoading(false);
            setError("Passwords do not match.");
            return;
        }

        const trimmedFormData = {
            password: formData.password.trim(),
            confirm_password: formData.confirm_password.trim(),
            user_mobile: formData.user_mobile.trim(),
        };

        postData("/addPassword", { formData: trimmedFormData });
    };

    return (
        <div className="background show-spinner no-footer">
            <div className="fixed-background"></div>
            <main>
                <div className="container">
                    <div className="row h-100">
                        <div className="col-12 col-md-10 mx-auto my-auto">
                            <div className="card auth-card" style={{
                                background: 'rgb(255 255 255 / 40%)',
                                boxShadow: '2px 3px 10px rgb(0 0 0 / 40%), 2px 3px 10px rgb(0 0 0 / 40%)',
                                backdropFilter: 'blur(4px)'
                            }}>
                                <div className="position-relative image-side">
                                    <div className="w-100" style={{ height: '100px' }}></div>
                                </div>
                                <div className="form-side">
                                    <div className="row">
                                        <div className="col-6">
                                            <a href="/" className=''>
                                                <span className="logo-single mb-n3"></span>
                                            </a>
                                        </div>
                                        <div className="col-6">
                                            <h2 className="float-right" style={{ marginTop: '14px', fontSize: '1.3rem' }}>Password</h2>
                                        </div>
                                    </div>
                                    <hr className='mb-4' />
                                    {error && <p className="text-danger mb-3">{error}</p>} {/* Show error message */}
                                    <form onSubmit={handleSubmit}>
                                        <label className="form-group has-float-label mb-4">
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.user_mobile}
                                                style={{ backgroundColor: '#efefef !important' }}
                                                onChange={(e) => {
                                                    // Remove spaces from the input value
                                                    const cleanedValue = e.target.value.replace(/\s+/g, '');
                                                    setFormData({ ...formData, user_mobile: cleanedValue })
                                                }}
                                            />
                                            <span>Enter Mobile or Email</span>
                                        </label>
                                        {/* Password Field */}
                                        <label className="form-group has-float-label mb-4 position-relative">
                                            <input
                                                type={showPassword.password ? "text" : "password"}
                                                className="form-control"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                style={{ backgroundColor: '#efefef !important' }}
                                                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                                                required
                                            />
                                            <span>Enter New Password</span>
                                            <i
                                                className={`eye-icon ${showPassword.password ? 'fa fa-eye-slash' : 'fa fa-eye'}`}
                                                style={{ position: 'absolute', right: '10px', top: '15px', cursor: 'pointer' }}
                                                onClick={() => setShowPassword({ ...showPassword, password: !showPassword.password })}
                                            ></i>
                                        </label>

                                        {/* Confirm Password Field */}
                                        <label className="form-group has-float-label mb-4 position-relative">
                                            <input
                                                type={showPassword.confirm_password ? "text" : "password"}
                                                className="form-control"
                                                value={formData.confirm_password}
                                                onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                                                style={{ backgroundColor: '#efefef !important' }}
                                                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                                                title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                                                required
                                            />
                                            <span>Confirm New Password</span>
                                            <i
                                                className={`eye-icon ${showPassword.confirm_password ? 'fa fa-eye-slash' : 'fa fa-eye'}`}
                                                style={{ position: 'absolute', right: '10px', top: '15px', cursor: 'pointer' }}
                                                onClick={() => setShowPassword({ ...showPassword, confirm_password: !showPassword.confirm_password })}
                                            ></i>
                                        </label>

                                        <button className="btn btn-primary btn-lg btn-shadow btn-multiple-state float-right w-100" type="submit">
                                            {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Next'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <style>
                {`
                    .card {
                        background: rgb(255 255 255 / 40%);
                        box-shadow: 2px 3px 10px rgb(0 0 0 / 40%), 2px 3px 10px rgb(0 0 0 / 40%);
                        backdrop-filter: blur(4px);
                    }
                    .form-control {
                        background: #ffffff47 !important;
                    }
                    .has-float-label label::after,
                    .has-float-label > span::after {
                        background: #eaeced !important;
                    }
                    .has-float-label > span::after {
                        height: 20px!important;
                        top: -3px!important;
                    }
                    .has-float-label > span:last-of-type {
                        font-size: 1.13em;
                    }
                    label {
                        margin-bottom: 0.3rem;
                        margin-left: 0px !important;
                    }
                `}
            </style>
        </div>
    );
};

export default PasswordCreation;
