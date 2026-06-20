import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { roleActions } from "../../store/roleSlice"

function RoleEditCollapse({ data, role_id }) {
    const [role_name, setRoleName] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = role_id && data.findIndex((ele) => ele.role_id === role_id);

    const role = data[findIndex];
    useEffect(() => {
        if (role) {
            setRoleName(role.role_name);
        }
    }, [role]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(roleActions.updateRole({ role_id: role.role_id, role_name: obj.role_name }));
                // Collapse the form after successful submission
                // document.getElementById("edit-role").classList.remove("show");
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
            putData(`/role/${role.role_id}`, { role_name });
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
        errors.role_name = handleRole(role_name);
        return errors;
    };

    const handleRole = (role_name) => {
        if (!role_name.trim()) {
            return "Role is Required";
        }
        else if (role_name.length > 50) {
            return "Role Name should be less than 50 characters";
        }
        else if (!/^[A-Z][a-zA-Z\s&.]*$/.test(role_name)) {
            return "Role Name should start with a capital letter and contain only letters, spaces, ampersands (&), and periods (.).";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "role_name":
                error = handleRole(value);
                setErrors({ ...errorMsg, role_name: error });
                break;
            default:
                break;
        }
    }

    return (
        <div className="collapse" id="edit-role">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-role" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label htmlFor="">Role Name</label>
                                        <input
                                            type="text"
                                            name="role_name"
                                            className="form-control"
                                            placeholder=""
                                            value={role_name}
                                            onChange={(e) => setRoleName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.role_name && <span className="text-danger">{errorMsg.role_name}</span>}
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


export default RoleEditCollapse;
