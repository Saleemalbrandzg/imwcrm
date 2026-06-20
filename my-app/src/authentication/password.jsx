import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import http from "../services/httpService.js";
import auth from "../services/auth.js";
import { jwtDecode } from "jwt-decode";

const PasswordForm = () => {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [userData, setData] = useState([]);
    const navigate = useNavigate();
    const [show, setShow] = useState(false);
    const { id } = useParams();

    const findData = id && userData.find((user) =>
        user.user_id === id
    );

    if(findData) auth.login(findData.emailToken);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/userData");
                const {data} = response;
                setData(data.userData);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, []);

    const handleShow = () => {
        setShow(!show)
    }

    const postData = async (url, obj) => {
        try {
            let response = await http.post(url, obj);
            if (response.status === 200) {
                swal("Good job!", response.data.message, "success");
                navigate("/login");
            } else if (response.status === 400) {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 400) {
                swal("Oops", ex.response.data.message, "error");
            }
            // Handle other exceptions if needed
            throw ex;
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setErrors({ confirmPassword: "Passwords do not match" });
        } else {
            // Handle form submission here
            postData("/addPassword", { password, user_email: findData.user_email })
        }
    }

    return (
        <div className="fixed-background">
            <main>
                <div className="container">
                    <div className="row h-100">
                        <div className="col-12 col-md-10 mx-auto my-auto">
                            <div className="card auth-card">
                                <div className="position-relative image-side">
                                    <div className="w-100" style={{ height: '100px' }}></div>
                                </div>
                                <div className="form-side">
                                    <a href="Dashboard.Default.html">
                                        <span className="logo-single"></span>
                                    </a>
                                    <h2 className="mb-1">Password</h2>
                                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="Separator" />

                                    <form onSubmit={handleSubmit}>
                                        <div className="form-group has-float-label mb-4">
                                            <label htmlFor="password">Enter Pin</label>
                                            <div className="input-group">
                                                <input type={show ? "text" : "password"} className="form-control" id="password" placeholder=" " value={password} onChange={(e) => setPassword(e.target.value)} />
                                                <div className="input-group-append">
                                                    <button className="btn btn-outline-secondary" type="button" onClick={handleShow}>
                                                        {show ? <i className="fad fa-eye"></i> : <i className="fad fa-eye-slash"></i>}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Confirm Password Field */}
                                        <div className="form-group has-float-label mb-4">
                                            <label>Re-Enter Pin</label>
                                            <div className="input-group">
                                                <input type={show ? "text" : "password"} className="form-control" id="password2" placeholder=" " value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                                                <div className="input-group-append">
                                                    <button className="btn btn-outline-secondary" type="button" onClick={handleShow}>
                                                        {show ? <i className="fad fa-eye"></i> : <i className="fad fa-eye-slash"></i>}
                                                    </button>
                                                </div>
                                            </div>
                                            {errors.confirmPassword && <div className="text-danger">{errors.confirmPassword}</div>}
                                        </div>

                                        <div className="col-12">
                                            <button className="btn btn-primary btn-lg btn-shadow btn-multiple-state float-right" type="submit">
                                                Next
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default PasswordForm;
