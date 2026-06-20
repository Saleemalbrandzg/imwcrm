import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { departActions } from "../../store/departmentSlice";

function DepartmentEditCollapse({ data, department_id }) {
    const [department_name, setDepartmentName] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = department_id && data.findIndex((ele) => ele.department_id === department_id);

    const department = data[findIndex];

    useEffect(() => {
        if (department) {
            setDepartmentName(department.department_name);
        }
    }, [department]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(departActions.updateDepartment({ department_id: department.department_id, department_name: obj.department_name }));
                // Collapse the form after successful submission
                // document.getElementById("edit-department").classList.remove("show");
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
            putData(`/department/${department.department_id}`, { department_name });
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
        errors.department_name = handleDepartment(department_name);
        return errors;
    };

    const handleDepartment = (department_name) => {
        // Check if the department name is empty
        if (!department_name.trim()) {
            return "Department Name is Required";
        }
        // Check if the department name exceeds 40 characters
        if (department_name.length > 50) {
            return "Department Name should be less than 50 characters";
        }

        // Regular expression to allow all characters except certain special characters used in SQL injection
        const sqlInjectionPattern = /['";\\<>]/; // Add any other special characters you want to disallow
        if (sqlInjectionPattern.test(department_name)) {
            return "Department Name contains invalid characters.";
        }

        // Updated regular expression to allow capital letters, spaces, special characters like '&', '(', ')', '-', ',', and digits
        const namePattern = /^[A-Za-z0-9\s&(),-]*[A-Z][A-Za-z0-9\s&(),-]*$/;
        // Validate the department name
        if (!namePattern.test(department_name)) {
            return "Department Name should start with a capital letter and contain only letters, numbers, spaces, or certain special characters.";
        }

        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "department_name":
                error = handleDepartment(value);
                setErrors({ ...errorMsg, department_name: error });
                break;
            default:
                break;
        }
    }

    return (
        <div className="collapse" id="edit-department">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-department" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label htmlFor="">Department Name</label>
                                        <input
                                            type="text"
                                            name="department_name"
                                            className="form-control"
                                            placeholder=""
                                            value={department_name}
                                            onChange={(e) => setDepartmentName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            disabled={department_name === 'OPD'}
                                            maxLength={50}
                                        />
                                        {errorMsg.department_name && <span className="text-danger">{errorMsg.department_name}</span>}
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
export default DepartmentEditCollapse;
