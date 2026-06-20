import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { lengthOfStayActions } from '../../store/lengthOfStaySlice';

function LengthOfStayEditCollapse({ data, id }) {
    const [lengthOfStay, setName] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = id && data.findIndex((ele) => ele.id === id);

    const invoice = data[findIndex];

    useEffect(() => {
        if (invoice) {
            setName(invoice.lengthOfStay);
        }
    }, [invoice]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(lengthOfStayActions.updateLengthOfStay({ id: invoice.id, lengthOfStay: obj.lengthOfStay }));
                // Collapse the form after successful submission
                // document.getElementById("edit-department").classList.remove("show");
            }
        } catch (ex) {
            if (ex.response) {
                const { status, data } = ex.response;
                if (status === 400) {
                    setAlert({ visible: true, message: data.message, type: "warning" }); // Handle duplicate error
                } else if (status === 500) {
                    setAlert({ visible: true, message: data.message, type: "error" }); // Internal server error
                } else {
                    setAlert({ visible: true, message: "Something went wrong", type: "error" });
                }
            } else {
                setAlert({ visible: true, message: "Network error", type: "error" });
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/lengthofstay/${invoice.id}`, { lengthOfStay });
        } else {
            setErrors(errors);
        }
    };

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    };
    const validateAll = () => {
        let errors = {};
        errors.lengthOfStay = handleName(lengthOfStay);
        return errors;
    };

    const handleName = (lengthOfStay) => {
        // Check if the department name is empty
        if (!lengthOfStay.trim()) {
            return "Required";
        }
        // Check if the department name exceeds 40 characters
        if (lengthOfStay.length > 50) {
            return "should be less than 50 characters";
        }

        // Regular expression to allow all characters except certain special characters used in SQL injection
        const sqlInjectionPattern = /['";\\<>]/; // Add any other special characters you want to disallow
        if (sqlInjectionPattern.test(lengthOfStay)) {
            return "contains invalid characters.";
        }

        // Updated regular expression to allow capital letters, spaces, special characters like '&', '(', ')', '-', ',', and digits
        const namePattern = /^[A-Za-z0-9\s&(),-]*[A-Z][A-Za-z0-9\s&(),-]*$/;
        // Validate the department name
        if (!namePattern.test(lengthOfStay)) {
            return "should start with a capital letter and contain only letters, numbers, spaces, or certain special characters.";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "currency_name":
                error = handleName(value);
                setErrors({ ...errorMsg, currency_name: error });
                break;
            default:
                break;
        }
    }

    return (
        <div className="collapse" id="edit-currency">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-currency" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Length Of Stay</label>
                                        <input
                                            type="text"
                                            name="lengthOfStay"
                                            value={lengthOfStay}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                setErrors({ ...errorMsg, lengthOfStay: '' });
                                            }}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.lengthOfStay && <span className="text-danger">{errorMsg.lengthOfStay}</span>}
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
                                    <div className="col-sm-12 col-lg-6 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state">
                                            Update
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
export default LengthOfStayEditCollapse;
