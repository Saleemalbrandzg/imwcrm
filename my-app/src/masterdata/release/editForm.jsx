import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { releaseActions } from "../../store/releaseSlice";

function ReleaseEditCollpase({ data, release_id }) {
    const [version, setVersion] = useState("");
    const [dateOfRelease, setDateOfRelease] = useState(null);
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = release_id && data.findIndex((ele) => ele.release_id === release_id);

    const status = data[findIndex];

    useEffect(() => {
        if (status) {
            setVersion(status.version);
            setDateOfRelease(status.dateOfRelease);
        }
    }, [status]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(releaseActions.updateRelease({ release_id: status.release_id, version: obj.version, dateOfRelease: obj.dateOfRelease }));
                // Collapse the form after successful submission
                // document.getElementById("edit-status").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                // swal("Oops", ex.response.data.message, "error");
                setAlert({ visible: true, message: ex.response.data.message, type: "error" });
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/release/${status.release_id}`, { version, dateOfRelease });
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
        errors.version = handleVersion(version);
        errors.dateOfRelease = handleDate(dateOfRelease);
        return errors;
    };

    const handleVersion = (version) => {
        if (!version.trim()) {
            return "Version is Required";
        } else if (!/^\d+(\.\d+)?$/.test(version)) {
            return "Version must be a positive number (e.g., 1, 1.1, 2.3)";
        }
        return "";
    };

    const handleDate = (dateOfRelease) => {
        if (!dateOfRelease.trim()) {
            return "Date is Required";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "version":
                error = handleVersion(value);
                setErrors({ ...errorMsg, version: error });
                // Clear the error when valid status name is entered
                if (!error) {
                    setErrors((prevErrors) => ({ ...prevErrors, version: "" }));
                }
                break;
            case "dateOfRelease":
                error = handleDate(value);
                setErrors({ ...errorMsg, dateOfRelease: error });
                // Clear the error when valid hex code is entered
                if (!error) {
                    setErrors((prevErrors) => ({ ...prevErrors, dateOfRelease: "" }));
                }
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="edit-status">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-status" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Version</label>
                                        <input
                                            type="number" // Restrict input to numbers
                                            name="version"
                                            value={version}
                                            className="form-control"
                                            placeholder="Enter version (e.g., 1, 1.1)"
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (/^\d{0,6}(\.\d{0,2})?$/.test(val)) {
                                                    setVersion(val);
                                                }
                                            }}
                                            onBlur={handleFocusValidation}
                                            min="0" // Prevent negative values
                                            step="0.1" // Allow decimal values
                                        />
                                        {errorMsg.version && <span className="text-danger">{errorMsg.version}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Date Of Release</label>
                                        <input
                                            type="date"
                                            name="dateOfRelease"
                                            className="form-control"
                                            value={dateOfRelease}
                                            onChange={(e) => setDateOfRelease(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.dateOfRelease && <span className="text-danger">{errorMsg.dateOfRelease}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-md btn-multiple-state" type="submit">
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

export default ReleaseEditCollpase;
