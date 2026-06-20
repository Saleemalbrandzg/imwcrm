import React, { useState } from "react";
import http from "../../services/httpService";

function PDFDriveCollapse({ setUpdated }) {
    const [key_file, setJSONData] = useState("");
    const [folder_id, setFolderID] = useState("");
    const [errorMsg, setErrors] = useState({});

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                setUpdated(true);
                // Collapse the form after successful submission
                document.getElementById("savePDFDrive").classList.remove("show");
                setJSONData({});
                setFolderID("");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        let errors = validateAll(); // Validate all fields
        if (isValid(errors)) {
            try {
                postData("/savePDFDrive", { key_file: key_file, folder_id: folder_id });
            } catch (error) {
                swal("Error", "Failed to submit form. Please try again later.", "error");
            }
        } else {
            setErrors(errors); // Set errors if any field is invalid
        }
    };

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

    return (
        <div className="collapse" id="savePDFDrive">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3">Add Google Drive</h4>
                            <button type="button" className="close" aria-label="Close" data-target="#savePDFDrive" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <div className="separator mb-3"></div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-4 form-group">
                                        <label htmlFor="">Key File</label>
                                        <textarea
                                            type="text"
                                            name="key_file"
                                            className="form-control"
                                            value={key_file}
                                            onChange={(e) => setJSONData(e.target.value)}
                                            onBlur={handleFocusValidation}
                                            rows={10}
                                        />
                                        {errorMsg.key_file && <span className="text-danger">{errorMsg.key_file}</span>}
                                    </div>
                                    <div className="col-sm-4 form-group">
                                        <label htmlFor="">Folder ID</label>
                                        <input
                                            type="text"
                                            name="folder_id"
                                            className="form-control"
                                            value={folder_id}
                                            onChange={(e) => setFolderID(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.folder_id && <span className="text-danger">{errorMsg.folder_id}</span>}
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="col-sm-8">
                                        <button type="submit" className="float-right btn btn-primary btn-sm btn-multiple-state">
                                            <i className="far fa-plus"></i> Add Google Drive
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
export default PDFDriveCollapse;
