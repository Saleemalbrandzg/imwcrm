import React, { useEffect, useRef, useState } from "react";
import http from "../services/httpService";
import { Link, useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha"; // Import reCAPTCHA
import CryptoJS from "crypto-js"; // Import CryptoJS for encryption/decryption

const Login = () => {
  const [formData, setFormData] = useState({
    value: "",
    password: "",
  });
  const [data, setData] = useState("");
  const [data1, setData1] = useState("");
  const [captchaErrorData, setCaptchaErrorData] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null); // reCAPTCHA state
  const [reCaptchas, setReCaptcha] = useState([]);
  const [rememberMe, setRememberMe] = useState(false); // Track Remember Me state
  const [showPassword, setShowPassword] = useState({ password: false });
  const captchaRef = useRef();

  // Secret key for encryption
  const secretKey = "secretKey12345678";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await http.get("/reCaptcha");
        setReCaptcha(response.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    // Load stored credentials (if any) on component mount
    const storedValue = localStorage.getItem("storedValue");
    const storedPassword = localStorage.getItem("storedPassword");
    if (storedValue && storedPassword) {
      const decryptedPassword = CryptoJS.AES.decrypt(
        storedPassword,
        secretKey
      ).toString(CryptoJS.enc.Utf8);
      setFormData({
        value: storedValue,
        password: decryptedPassword,
      });
    }

    fetchData();
  }, []);

  const postData = async (url, obj) => {
    try {
      const response = await http.post(url, obj);

      if (response.status === 200) {
        // swal("OTP", response.data.message, "success");
        setData1(response.data.message);
        localStorage.setItem("email", response.data.email); // Store email in local storage
        localStorage.setItem("mobile", response.data.mobile); // Store email in local storage
        navigate("/OTP"); // Navigate without email in URL
      }
    } catch (error) {
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error("Error response:", error.response);
        if (error.response.status === 400) {
          setData(error.response.data.message);
        } else {
          setData("An unexpected error occurred. Please try again.");
        }
      } else if (error.request) {
        // The request was made but no response was received
        console.error("Error request:", error.request);
        setData("No response received from the server. Please try again.");
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error("Error message:", error.message);
        setData("An error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const validateInput = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email regex
    const mobileRegex = /^\+\d{1,3}\s?\d{10}$/; // Mobile with country code (e.g., +91 9876543210 or +919876543210)

    return emailRegex.test(value) || mobileRegex.test(value);
  };

  // const handleSubmit = (event) => {
  //     event.preventDefault();
  //     setLoading(true);

  //     if (!validateInput(formData.value)) {
  //         setData("Please enter a valid email or mobile number with country code e.g., '+91XXXXXXXXXX'.");
  //         setLoading(false);
  //         return;
  //     }

  //     // const trimmedFormData = formData.trim();
  //     const formData1 = {
  //         password: formData.password.trim(),
  //         value: formData.value.trim(),
  //     };

  //     // Encrypt and store credentials in localStorage if "Remember Me" is checked
  //     if (rememberMe) {
  //         const encryptedPassword = CryptoJS.AES.encrypt(formData.password.trim(), secretKey).toString();
  //         localStorage.setItem('storedValue', formData.value.trim());
  //         localStorage.setItem('storedPassword', encryptedPassword);
  //     } else {
  //         // Clear credentials if "Remember Me" is unchecked
  //         localStorage.removeItem('storedValue');
  //         localStorage.removeItem('storedPassword');
  //     }

  //     postData("/sendOTP", { formData: formData1 });
  // };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!captchaValue) {
      setCaptchaErrorData("Please complete the CAPTCHA");
      return;
    }
    setLoading(true);
    const formData1 = {
      password: formData.password.trim(),
      value: formData.value.trim(),
    };
    // Encrypt and store credentials in localStorage if "Remember Me" is checked
    if (rememberMe) {
      const encryptedPassword = CryptoJS.AES.encrypt(
        formData.password.trim(),
        secretKey
      ).toString();
      localStorage.setItem("storedValue", formData.value.trim());
      localStorage.setItem("storedPassword", encryptedPassword);
    } else {
      // Clear credentials if "Remember Me" is unchecked
      localStorage.removeItem("storedValue");
      localStorage.removeItem("storedPassword");
    }
    captchaRef.current.reset();
    postData("/sendOTP", { formData: formData1, recaptchaToken: captchaValue });
  };

  const onCaptchaChange = (value) => {
    setCaptchaValue(value);
    setCaptchaErrorData(""); // Clear the CAPTCHA error when input changes
  };

  const handlePasswordChange = (e) => {
    setFormData({ ...formData, password: e.target.value });
    setCaptchaErrorData(""); // Clear the CAPTCHA error when input changes
    setData("");
  };

  return (
    <div className="background show-spinner no-footer">
      <div className="fixed-background"></div>
      <main>
        <div className="container">
          <div className="row h-100">
            <div className="col-12 col-md-10 mx-auto my-auto">
              <div
                className="card auth-card"
                style={{
                  background: "rgb(255 255 255 / 40%)",
                  boxShadow:
                    "2px 3px 10px rgb(0 0 0 / 40%), 2px 3px 10px rgb(0 0 0 / 40%)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <div className="position-relative image-side">
                  <div className="w-100" style={{ height: "100px" }}></div>
                </div>
                <div className="form-side">
                  <div className="row">
                    <div className="col-6">
                      <a href="/" className="">
                        <span className="logo-single mb-n3"></span>
                      </a>
                    </div>
                    <div className="col-6">
                      <h2
                        className="float-right"
                        style={{ marginTop: "14px", fontSize: "1.3rem" }}
                      >
                        LOGIN
                      </h2>
                    </div>
                  </div>
                  <hr className="mb-4" />
                  <form onSubmit={handleSubmit}>
                    <p className="text-danger">{data}</p>
                    <label className="form-group has-float-label mb-4">
                      <input
                        type="text"
                        className="form-control"
                        value={formData.value}
                        onChange={(e) => {
                          // Remove spaces from the input value
                          const cleanedValue = e.target.value.replace(
                            /\s+/g,
                            ""
                          );
                          setFormData({ ...formData, value: cleanedValue }); // Use cleanedValue instead of e.target.value
                          setData(""); // Clear the error message when input changes
                        }}
                        style={{ backgroundColor: "#efefef !important" }}
                      />
                      <span>Enter Email or Mobile</span>
                    </label>

                    <label className="form-group has-float-label mb-4 position-relative">
                      <input
                        type={
                          showPassword.confirm_password ? "text" : "password"
                        }
                        className="form-control"
                        value={formData.password}
                        pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                        title="Must contain at least one number and one uppercase and lowercase letter, and at least 8 or more characters"
                        required
                        onChange={handlePasswordChange} // Clear CAPTCHA error when typing password
                        style={{ backgroundColor: "#efefef !important" }}
                      />
                      <span>Password</span>
                      <i
                        className={`eye-icon ${
                          showPassword.confirm_password
                            ? "fa fa-eye-slash"
                            : "fa fa-eye"
                        }`}
                        style={{
                          position: "absolute",
                          right: "10px",
                          top: "15px",
                          cursor: "pointer",
                        }}
                        onClick={() =>
                          setShowPassword({
                            ...showPassword,
                            confirm_password: !showPassword.confirm_password,
                          })
                        }
                      ></i>
                    </label>

                    <div className="recaptcha-container">
                      {" "}
                      {/* Responsive container */}
                      {reCaptchas.length > 0 && (
                        <ReCAPTCHA
                          sitekey={reCaptchas[0].site_key} // Add your site key from the array
                          onChange={onCaptchaChange} // Callback function to handle CAPTCHA changes
                          ref={captchaRef}
                        />
                      )}
                    </div>
                    <p className="text-danger mt-1">{captchaErrorData}</p>

                    <div className="d-flex flex-column flex-md-row justify-content-between">
                      <div className="d-flex justify-content-between align-items-center mb-2 w-100">
                        <div
                          className="custom-control custom-checkbox"
                          style={{ marginRight: "65px" }}
                        >
                          <input
                            type="checkbox"
                            className="custom-control-input"
                            id="customCheckThis"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)} // Track checkbox state
                          />
                          <label
                            className="custom-control-label"
                            htmlFor="customCheckThis"
                          >
                            Remember Me!
                          </label>
                        </div>
                        <Link
                          to="/passwordCreation"
                          className="ml-auto"
                          onClick={() =>
                            localStorage.setItem("password", "password")
                          }
                        >
                          <i className="fal fa-lock-alt mr-1"></i> Forgot
                          password?
                        </Link>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-lg btn-shadow btn-multiple-state w-100"
                      type="submit"
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        "Send OTP"
                      )}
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
                         .recaptcha-container {
                        max-width: 100%;
                        display: flex;
                    }
                    @media (max-width: 768px) {
                        .recaptcha-container {
                            transform: scale(0.85); /* Adjust scaling as needed */
                            transform-origin: 0 0;
                        }
                    }
                    @media (max-width: 576px) {
                        .recaptcha-container {
                            transform: scale(0.75); /* Further scaling for smaller devices */
                            transform-origin: 0 0;
                        }
                    }
                `}
      </style>
    </div>
  );
};
export default Login;
