import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { statusActions } from "../../store/statusSlice"

function StatusCollapse({ data }) {
    const [status_name, setStatus] = useState("");
    const [hex_code, setHex] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateStatusId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(statusActions.addStatus({ status_id: obj.newStatusId, status_name: obj.status_name, hex_code: obj.hex_code }));
                setStatus('');
                setHex('');
                // Collapse the form after successful submission
                // document.getElementById("status").classList.remove("show");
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
        const newStatusId = generateStatusId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/status", { status_name, hex_code, newStatusId })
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
    };

    const validateAll = () => {
        let errors = {};
        errors.status_name = handleStatus(status_name);
        errors.hex_code = handleHex(hex_code);
        return errors;
    };

    const handleStatus = (status_name) => { 
        if (!status_name.trim()) {
            return "Status is Required";
        }
        else if (status_name.length > 50) {
            return "Status Name should be less than 50 characters";
        }
        else if (!/^[A-Z][a-z]*(?:\s?-?\s?[A-Z]?[a-z]*|\s?&\s?[A-Z]?[a-z]*)*$/.test(status_name)) {
            return "Status should start with a capital letter and contain only letters, spaces, hyphens, and '&'. For example, 'Ready & Waiting'.";
        }
        return "";
    };
    
    const handleHex = (hex_code) => {
        if (!hex_code.trim()) {
            return "Hex_Code is Required";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "status_name":
                error = handleStatus(value);
                setErrors({ ...errorMsg, status_name: error });
                // Clear the error when valid status name is entered
                if (!error) {
                    setErrors((prevErrors) => ({ ...prevErrors, status_name: "" }));
                }
                break;
            case "hex_code":
                error = handleHex(value);
                setErrors({ ...errorMsg, hex_code: error });
                // Clear the error when valid hex code is entered
                if (!error) {
                    setErrors((prevErrors) => ({ ...prevErrors, hex_code: "" }));
                }
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="status">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#status" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Status Name</label>
                                        <input
                                            type="text"
                                            name="status_name"
                                            value={status_name}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setStatus(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.status_name && <span className="text-danger">{errorMsg.status_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Color Code</label>
                                        <input
                                            type="color"
                                            name="hex_code"
                                            className="form-control"
                                            value={hex_code}
                                            onChange={(e) => setHex(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.hex_code && <span className="text-danger">{errorMsg.hex_code}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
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

export default StatusCollapse;
