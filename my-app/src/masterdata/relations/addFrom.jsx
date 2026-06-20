import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { reltnActions } from "../../store/relationSlice";

function RelationCollapse({ data }) {
    const [relation_name, setName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateRelationId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(reltnActions.addRelation({ relation_id: obj.newRelationId, relation_name: obj.relation_name }));
                setName("");
                // Collapse the form after successful submission
                // document.getElementById("relation").classList.remove("show");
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
        const newRelationId = generateRelationId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/relation", { relation_name, newRelationId })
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
        errors.relation_name = handleName(relation_name);
        return errors;
    };

    const handleName = (relation_name) => {
        if (!relation_name.trim()) {
            return "Relation Name is Required";
        }
        else if (relation_name.length > 50) {
            return "Relation Name should be less than 50 characters";
        }
        else if (!/^[A-Z][a-z]*(\s?-?\s?[A-Z][a-z]*)*$/.test(relation_name)) {
            return "Relation Name should start with a capital letter and contain only letters, spaces, and hyphens. For example, 'Sister - In - Law'.";
        }
        return ""; // No error
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "relation_name":
                error = handleName(value);
                setErrors({ ...errorMsg, relation_name: error });
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="relation">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#relation" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Relation</label>
                                        <input
                                            type="text"
                                            name="relation_name"
                                            value={relation_name}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.relation_name && <span className="text-danger">{errorMsg.relation_name}</span>}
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
                                        <button className="btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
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

export default RelationCollapse;
