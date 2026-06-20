import React, { useEffect, useState } from "react";
import http from "../../services/httpService";

function ReferredByEditCollapse({ setUpdated, data, referred_id }) {
    const [referred_name, setName] = useState("");
    const [referred_contact, setContact] = useState("");
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = referred_id && data.findIndex((ele) => ele.referred_id === referred_id);

    const access = data[findIndex];

    useEffect(() => {
        if (access) {
            setName(access.referred_name);
            setContact(access.referred_contact);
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
                // document.getElementById("edit-referredBy").classList.remove("show");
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
                putData(`/referredBy/${referred_id}`, { referred_name: referred_name, referred_contact: referred_contact })
            } catch (error) {
                swal("Error", "Failed to submit form. Please try again later.", "error");
            }
        } else {
            setErrors(errors);
        }
    }

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.referred_name = handleName(referred_name);
        errors.referred_contact = handleContact(referred_contact);
        return errors;
    }

    const handleName = (referred_name) => {
        const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
        // Check if the referred_name is empty
        if (!referred_name) {
            return "Name is required"; // Required field error
        }
        if (referred_name) {
            if (!nameRegex.test(referred_name)) {
                return "Each word should start with a capital letter and only letters and numbers are allowed";
            }
            if (referred_name.length > 50) {
                return "Name should be less than 50 characters";
            }
        }
        return "";
    };
    const handleContact = (referred_contact) => {
        const mobileRegex = /^[0-9+-]*$/;
        const countryCode = "+91";

        if (referred_contact) {
            // Check if the contact starts with +91
            if (!referred_contact.startsWith(countryCode)) {
                return "The number must start with country code '+91XXXXXXXXXX'";
            }
            // Validate for only numbers, +, and -
            if (!mobileRegex.test(referred_contact)) {
                return "Only Numbers, +, and - are allowed";
            }
            // Ensure the number is less than 20 digits
            if (referred_contact.length > 20) {
                return "The Number should be less than 20 digits";
            }
        }

        return "";
    };
    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "referred_name":
                error = handleName(value);
                setErrors({ ...errorMsg, referred_name: error });
                break;
            case "referred_contact":
                error = handleContact(value);
                setErrors({ ...errorMsg, referred_contact: error });
                break;
            default:
                break;
        }
    }
    return (
        <div className="collapse" id="edit-referredBy">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-referredBy" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Name</label>
                                        <input
                                            type="text"
                                            id="referred_name"
                                            name="referred_name"
                                            className="form-control"
                                            value={referred_name}
                                            onChange={(e) => setName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            disabled={referred_name === 'IMW'} // Disable if name is 'IMW'
                                            maxLength={50}
                                        />
                                        {errorMsg.referred_name && <span className="text-danger">{errorMsg.referred_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Contact</label>
                                        <input
                                            type="text"
                                            id="referred_contact"
                                            name="referred_contact"
                                            className="form-control"
                                            placeholder=""
                                            value={referred_contact}
                                            onChange={(e) => setContact(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.referred_contact && <span className="text-danger">{errorMsg.referred_contact}</span>}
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
                                                            <i class="fas fa-exclamation-circle"></i> Error!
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
export default ReferredByEditCollapse;
