import React, { useEffect, useState } from "react";
import http from "../../services/httpService";

function ReCaptchaByEditCollapse({ setUpdated, data, reCaptcha_id }) {
    const [site_key, setSiteKey] = useState("");
    const [secret_key, setSecretKey] = useState("");
    const [errorMsg, setErrors] = useState({});
    const [isSiteKeyEdited, setIsSiteKeyEdited] = useState(false);  // Track if site key is edited
    const [isSecretKeyEdited, setIsSecretKeyEdited] = useState(false);  // Track if secret key is edited
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = reCaptcha_id && data.findIndex((ele) => ele.reCaptcha_id === reCaptcha_id);

    const access = data[findIndex];

    useEffect(() => {
        if (access) {
            setSiteKey(access.site_key);
            setSecretKey(access.secret_key);
        }
    }, [access]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                setUpdated(true);
                // Collapse the form after successful submission
                // document.getElementById("edit-reCaptcha").classList.remove("show");
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                putData(`/reCaptcha/${reCaptcha_id}`, { site_key: site_key, secret_key: secret_key })
            } catch (error) {
                // swal("Error", "Failed to submit form. Please try again later.", "error");
                setAlert({ visible: true, message: "Failed to submit form. Please try again later.", type: "error" });
            }
        } else {
            setErrors(errors);
        }
    }

    const isValid = (errors) => {
        return Object.values(errors).every(error => !error); // Check if all errors are empty (no errors)
    };

    const validateAll = () => {
        let errors = {};
        errors.site_key = handleSiteKey(site_key);
        errors.secret_key = handleSecretKey(secret_key);
        return errors;
    };

    const handleSiteKey = (value) => {
        return value.trim() === "" ? "Site key is required" : ""; // Check if site_key is empty
    };

    const handleSecretKey = (value) => {
        return value.trim() === "" ? "Secret key is required" : ""; // Check if secret_key is empty
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "site_key":
                error = handleSiteKey(value);
                setErrors({ ...errorMsg, site_key: error });
                break;
            case "secret_key":
                error = handleSecretKey(value);
                setErrors({ ...errorMsg, secret_key: error });
                break;
            default:
                break;
        }
    };

    // Function to mask the key, showing only the last 4 characters
    const maskKey = (key) => {
        return '..........'.concat(key.slice(-4));
    };

    return (
        <div className="collapse" id="edit-reCaptcha">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-reCaptcha" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Site Key</label>
                                        <input
                                            type="text"
                                            id="site_key"
                                            name="site_key"
                                            className="form-control"
                                            placeholder={isSiteKeyEdited ? site_key : maskKey(site_key)}  // Show masked or full based on edit
                                            value={isSiteKeyEdited ? site_key : ""}  // Empty value, unless edited
                                            onChange={(e) => {
                                                setIsSiteKeyEdited(true);  // Mark as edited when user starts typing
                                                setSiteKey(e.target.value);  // Update state with full value
                                            }}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.site_key && <span className="text-danger">{errorMsg.site_key}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Secret Key</label>
                                        <input
                                            type="text"
                                            id="secret_key"
                                            name="secret_key"
                                            className="form-control"
                                            placeholder={isSecretKeyEdited ? secret_key : maskKey(secret_key)}  // Show masked or full based on edit
                                            value={isSecretKeyEdited ? secret_key : ""}  // Empty value, unless edited
                                            onChange={(e) => {
                                                setIsSecretKeyEdited(true);  // Mark as edited when user starts typing
                                                setSecretKey(e.target.value);  // Update state with full value
                                            }}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.secret_key && <span className="text-danger">{errorMsg.secret_key}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-sm btn-multiple-state">
                                            Update
                                        </button>
                                    </div>
                                    <div className="col-md-12 col-lg-4 form-group">
                                        {alert.visible && (
                                            <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
                                                <strong className="mr-1">
                                                    {alert.type === "success" ? (
                                                        <>
                                                            <i className="fas fa-check-circle"></i> Success!
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-exclamation-circle"></i> Error!
                                                        </>
                                                    )}
                                                </strong> {alert.message}
                                                <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default ReCaptchaByEditCollapse;
