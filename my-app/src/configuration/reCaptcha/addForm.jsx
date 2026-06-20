import React, { useState } from "react";
import http from "../../services/httpService";

function ReCaptchaByCollapse({ setUpdated }) {
    const [site_key, setSiteKey] = useState("");
    const [secret_key, setSecretKey] = useState("");
    const [errorMsg, setErrors] = useState({});

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                setUpdated(true);
                // Collapse the form after successful submission
                document.getElementById("reCaptcha").classList.remove("show");
                setSiteKey("");
                setSecretKey("");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        let errors = validateAll(); // Validate all fields
        if (isValid(errors)) {
            try {
                postData("/reCaptcha", { site_key: site_key, secret_key: secret_key });
            } catch (error) {
                swal("Error", "Failed to submit form. Please try again later.", "error");
            }
        } else {
            setErrors(errors); // Set errors if any field is invalid
        }
    };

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

    return (
        <div className="collapse" id="reCaptcha">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3">Add reCaptcha</h4>
                            <button type="button" className="close" aria-label="Close" data-target="#reCaptcha" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <div className="separator mb-3"></div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-4 form-group">
                                        <label htmlFor="">Site Key</label>
                                        <input
                                            type="text"
                                            id="site_key"
                                            name="site_key"
                                            className="form-control"
                                            value={site_key}
                                            onChange={(e) => setSiteKey(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.site_key && <span className="text-danger">{errorMsg.site_key}</span>}
                                    </div>
                                    <div className="col-sm-4 form-group">
                                        <label htmlFor="">Secret Key</label>
                                        <input
                                            type="text"
                                            id="secret_key"
                                            name="secret_key"
                                            className="form-control"
                                            value={secret_key}
                                            onChange={(e) => setSecretKey(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.secret_key && <span className="text-danger">{errorMsg.secret_key}</span>}
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="col-sm-8">
                                        <button type="submit" className="float-right btn btn-primary btn-sm btn-multiple-state">
                                            <i className="far fa-plus"></i> Add reCaptcha
                                        </button>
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
export default ReCaptchaByCollapse;
