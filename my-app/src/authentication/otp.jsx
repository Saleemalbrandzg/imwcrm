import React, { useState, useEffect, useRef } from 'react';
import http from "../services/httpService";
import { useNavigate } from 'react-router-dom';
import auth from "../services/auth.js";

function OTPForm() {
    const [otpCounter, setOTPCounter] = useState(300);
    const [OTP, setOTP] = useState("");
    const [showResendLink, setShowResendLink] = useState(false);
    const [errors, setErrors] = useState("");
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");
    const storedEmail = localStorage.getItem('email');
    const [isResent, setIsResent] = useState(false); // State to trigger effect
    const [showOtpSentMessage, setShowOtpSentMessage] = useState(true); // State to control message visibility
    // Inside the OTPForm component
    const timer = useRef(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const storedEmail = localStorage.getItem('email');
        const storedMobile = localStorage.getItem('mobile');
        if (storedEmail) {
            setEmail(storedEmail);
        }
        if (storedMobile) {
            setMobile(storedMobile);
        }

        const savedCounter = localStorage.getItem('otpCounter');
        const savedEndTime = localStorage.getItem('otpEndTime');

        if (savedCounter && savedEndTime) {
            const now = Math.floor(Date.now() / 1000);
            const endTime = parseInt(savedEndTime, 10);

            if (now < endTime) {
                setOTPCounter(endTime - now);
                setShowResendLink(false);
            } else {
                setShowResendLink(true);
                setOTPCounter(0);
            }
        } else {
            setOTPCounter(300);
            setShowResendLink(false);
        }

        timer.current = setInterval(() => {
            setOTPCounter(prevCounter => {
                if (prevCounter > 0) {
                    const newCounter = prevCounter - 1;
                    const endTime = Math.floor(Date.now() / 1000) + newCounter;
                    localStorage.setItem('otpCounter', newCounter);
                    localStorage.setItem('otpEndTime', endTime);
                    return newCounter;
                } else {
                    clearInterval(timer.current);
                    setShowResendLink(true);
                    localStorage.removeItem('otpCounter');
                    localStorage.removeItem('otpEndTime');
                    return 0;
                }
            });
        }, 1000);

        return () => clearInterval(timer.current);
    }, [isResent]); // Dependency array includes isResent

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        const trimmedOTP = OTP.trim();
        postOTP("/verifyingOTP", { OTP: trimmedOTP, user_email: email, user_mobile: mobile });
    };

    const postOTP = async (url, obj) => {
        try {
            let response = await http.post(url, obj);
            if (response.status === 200) {
                // swal("Good job!", response.data.message, "success");
                auth.login(response.data.token);
                const loginTime = new Date().toISOString();
                localStorage.setItem('loginTime', loginTime);
                // Reload the page after successful OTP verification
                window.location.reload();
                navigate("/");
            } else {
                setErrors(response.data.message);
                // swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 400) {
                setErrors(ex.response.data.message);
                // swal("Oops", ex.response.data.message, "error");
            } else {
                setErrors("An unexpected error occurred.");
                swal("Oops", "An unexpected error occurred.", "error");
            }
        } finally {
            setLoading(false);
        }
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj);
            if (response.status === 200) {
                setErrors("");
                // swal("OTP", response.data.message, "success");
            } else {
                setErrors(response.data.message);
                // swal("Oops", response.data.message, "error");
            }
        } catch (error) {
            setErrors(error.response ? error.response.data.message : "An unexpected error occurred.");
            // swal("Oops", error.response ? error.response.data.message : "An unexpected error occurred.", "error");
        } finally {
            setLoading(false);
        }
    };

    const resendOTP = () => {
        setLoading(true);
        const formData = { value: email === "undefined" ? mobile : email }; // Declare formData variable
        postData("/sendOTP", { formData: formData.value }); // Pass formData to postData
        setIsResent(prev => !prev); // Toggle to trigger useEffect
        setShowOtpSentMessage(true); // Show the OTP message after resending
    };

    const handleOTPChange = (e) => {
        setOTP(e.target.value);
        setShowOtpSentMessage(false); // Hide the OTP message when user starts typing
    };

    return (
        <>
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
                                    <div className="w-100" style={{ height: "100px !important" }}></div>
                                </div>
                                <div className="form-side">
                                    <div className="row">
                                        <div className="col-6">
                                            <a href="/" className=''>
                                                <span className="logo-single mb-n3"></span>
                                            </a>
                                        </div>
                                        <div className="col-6">
                                            <h2 className="float-right" style={{ marginTop: '14px', fontSize: '1.3rem' }}>OTP</h2>
                                        </div>
                                    </div>
                                    <hr className='mb-4' />
                                    <form onSubmit={handleSubmit}>
                                        {showOtpSentMessage && (
                                            <p className='' style={{ color: '#008080' }}>
                                                {email === "undefined"
                                                    ? `OTP sent successfully at your mobile number '${mobile}'`
                                                    : `OTP sent successfully at your email id '${email}'`}
                                            </p>
                                        )}
                                        <label className="form-group has-float-label mb-4" style={{ background: '#ffffff47 !important' }}>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={OTP}
                                                onChange={handleOTPChange}
                                                pattern="\s*\d{6}\s*"
                                                title="Please enter exactly 6 numeric digits"
                                            />
                                            <span>Enter OTP</span>
                                            {errors && <p className="text-danger mt-1">{errors}</p>}
                                        </label>
                                        {showResendLink ? (
                                            <button className="btn btn-light btn-shadow flex-column mr-2" type="button" onClick={resendOTP}>
                                                Resend OTP
                                            </button>
                                        ) : (
                                            <div className="d-flex justify-content-between align-items-center flex-wrap">
                                                <button className="btn btn-light btn-shadow flex-column full-width-btn" type="button">
                                                    Resend in{' '}
                                                    <span className="badge badge-primary mx-1 btn-shadow ms-1 me-1" id="otp_counter">
                                                        {otpCounter}
                                                    </span>{' '}
                                                    Seconds
                                                </button>


                                                <button className="btn btn-primary btn-lg btn-shadow btn-multiple-state float-right flex-column full-width-btn" type="submit">
                                                    <span className="label">
                                                        {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Next'}
                                                    </span>
                                                </button>
                                            </div>
                                        )}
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
        </>
    );
}
export default OTPForm;
