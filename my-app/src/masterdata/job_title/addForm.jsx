import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { jobActions } from "../../store/job_titleSlice"

function JobCollapse({ data }) {
    const [job_name, setName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateJobId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(jobActions.addJob({ job_id: obj.newJobId, job_name: obj.job_name }));
                setName('')
                // Collapse the form after successful submission
                // document.getElementById("job").classList.remove("show");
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
        const newJobId = generateJobId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/job", { job_name, newJobId })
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
        errors.job_name = handleName(job_name);
        return errors;
    };

    const handleName = (job_name) => {
        if (!job_name.trim()) {
            return "Job Title is Required";
        }
        else if (job_name.length > 50) {
            return "Job Name should be less than 50 characters";
        }
        else if (!/^[A-Z][a-zA-Z\s&.]*$/.test(job_name)) {
            return "Job Title should start with a capital letter and contain only letters, spaces, and hyphens.";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "job_name":
                error = handleName(value);
                setErrors({ ...errorMsg, job_name: error });
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="job">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#job" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Job Title</label>
                                        <input
                                            type="text"
                                            name="job_name"
                                            value={job_name}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setName(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.job_name && <span className="text-danger">{errorMsg.job_name}</span>}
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
export default JobCollapse;
