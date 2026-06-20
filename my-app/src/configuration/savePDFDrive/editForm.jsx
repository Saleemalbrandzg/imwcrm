import React, { useEffect, useState } from "react";
import http from "../../services/httpService";

function PDFDriveEditCollapse({ setUpdated, data, pdfdrive_id }) {
    const [key_file, setJSONData] = useState("");
    const [folder_id, setFolderID] = useState("");
    const [isFolderIdEdited, setIsFolderIdEdited] = useState(false);
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = pdfdrive_id && data.findIndex((ele) => ele.pdfdrive_id === pdfdrive_id);
    const access = data[findIndex];

    useEffect(() => {
        if (access) {
            // setJSONData(access.key_file);
            setFolderID(access.folder_id);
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
                // document.getElementById("edit-savePDFDrive").classList.remove("show");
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
                putData(`/savePDFDrive/${pdfdrive_id}`, { key_file: key_file, folder_id: folder_id })
            } catch (error) {
                // swal("Error", "Failed to submit form. Please try again later.", "error");
                setAlert({ visible: true, message: "Failed to submit form. Please try again later.", type: "error" });
            }
        } else {
            setErrors(errors);
        }
    }

    const isValid = (errors) => {
        return Object.values(errors).every(error => !error); // Check if all errors are empty (no errors)
    };

    const validateAll = () => {
        let errors = {};
        errors.key_file = handlePDFDriveJSON(key_file);
        errors.folder_id = handlePDFDriveFolderID(folder_id);
        return errors;
    };

    const handlePDFDriveJSON = (value) => {
        return value.trim() === "" ? "Key File is required" : "";
    };

    const handlePDFDriveFolderID = (value) => {
        return value.trim() === "" ? "Folder ID is required" : "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "key_file":
                error = handlePDFDriveJSON(value);
                setErrors({ ...errorMsg, key_file: error });
                break;
            case "folder_id":
                error = handlePDFDriveFolderID(value);
                setErrors({ ...errorMsg, folder_id: error });
                break;
            default:
                break;
        }
    };

    // Function to mask the key, showing only the last 4 characters
    const maskKey = (key) => {
        return '..........'.concat(key.slice(-4));
    };

    return (
        <div className="collapse" id="edit-savePDFDrive">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-savePDFDrive" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-md-12 form-group">
                                        <label htmlFor="">Key File</label>
                                        <textarea
                                            type="text"
                                            name="key_file"
                                            className="form-control"
                                            value={key_file}
                                            placeholder="Enter key file data"
                                            onChange={(e) => setJSONData(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            rows={10}
                                        />
                                        {errorMsg.key_file && <span className="text-danger">{errorMsg.key_file}</span>}
                                    </div>
                                    <div className="col-md-12 form-group">
                                        <label htmlFor="">Folder ID</label>
                                        <input
                                            type="text"
                                            name="folder_id"
                                            className="form-control"
                                            value={isFolderIdEdited ? folder_id : ""}  // Bind state variable
                                            placeholder={isFolderIdEdited ? folder_id : maskKey(folder_id)}  // Show masked or full based on edit
                                            onChange={(e) => {
                                                setIsFolderIdEdited(true);  // Mark as edited when user starts typing
                                                setFolderID(e.target.value);  // Update state with full value
                                            }}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.folder_id && <span className="text-danger">{errorMsg.folder_id}</span>}
                                    </div>
                                    <div className="col-12 form-group">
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
                                    <div className="col-md-12 form-group mt-2">
                                        <button type="submit" className="btn btn-primary btn-sm float-right btn-multiple-state">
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
export default PDFDriveEditCollapse;
