import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { genderActions } from "../../store/genderSlice"

function GenderEditCollapse({ data, gender_id }) {
    const [gender_name, setGenderName] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = gender_id && data.findIndex((ele) => ele.gender_id === gender_id);

    const gender = data[findIndex];
    useEffect(() => {
        if (gender) {
            setGenderName(gender.gender_name);
        }
    }, [gender]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(genderActions.updateGender({ gender_id: gender.gender_id, gender_name: obj.gender_name }));
                // Collapse the form after successful submission
                // document.getElementById("edit-gender").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", "Duplicate Gender not allowed", "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/gender/${gender.gender_id}`, { gender_name });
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
        errors.gender_name = handleGender(gender_name);
        return errors;
    };

    const handleGender = (gender_name) => {
        if (!gender_name.trim()) {
            return "Gender is Required";
        }
        else if (gender_name.length > 50) {
            return "Gender Name should be less than 50 characters";
        }
        else if (!/^[A-Z][a-z]*(\s?-\s?[A-Z][a-z]*)*$/.test(gender_name.trim())) {
            return "Each word should start with a capital letter, and only letters and hyphens are allowed.";
        }
        return ""; // No error
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "gender_name":
                error = handleGender(value);
                setErrors({ ...errorMsg, gender_name: error });
                break;
            default:
                break;
        }
    }

    return (
        <div className="collapse" id="edit-gender">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-gender" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Gender Name</label>
                                        <input
                                            type="text"
                                            name="gender_name"
                                            value={gender_name}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setGenderName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.gender_name && <span className="text-danger">{errorMsg.gender_name}</span>}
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

                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-md btn-multiple-state" type="submit">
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
export default GenderEditCollapse;
