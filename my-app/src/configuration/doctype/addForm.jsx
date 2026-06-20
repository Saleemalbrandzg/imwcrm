import React, { useEffect, useState } from "react";
import { Slider } from 'primereact/slider';
import "primereact/resources/themes/saga-blue/theme.css"; // Theme CSS
import "primereact/resources/primereact.min.css"; // PrimeReact CSS
import "primeicons/primeicons.css"; // PrimeIcons CSS
import http from "../../services/httpService";
import { doctypeActions } from "../../store/doctypeSlice";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

const AddDocTypeFile = () => {
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        doctype_id: '',
        doctype_filetype: '',
        doctype_filesize: [0, 50],
    });
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleChange = (value) => {
        setFormData(prevState => ({
            ...prevState,
            doctype_filesize: value
        }));
        setErrors(prevErrors => ({
            ...prevErrors,
            doctype_filesize: '', // Clear error on change
        }));
    };

    const generateDoctypeId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(doctypeActions.addDoctype({ doctype_id: obj.doctype_id, doctype_filetype: obj.doctype_filetype, doctype_filesize: obj.doctype_filesize }));
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newId = generateDoctypeId();
        const validationErrors = validateAll(formData);
        formData.doctype_id = newId;

        if (Object.keys(validationErrors).length === 0) {
            try {
                await postData("/doctype", formData); // Added response variable
                // Clear form fields after successful submission
                setFormData({
                    doctype_id: '',
                    doctype_filetype: '',
                    doctype_filesize: [0, 50],
                });
            } catch (error) {
                swal("Error", "Failed to submit form. Please try again later.", "error"); // Corrected error message
            }
        } else {
            setErrors(validationErrors);
        }
    };

    const validateAll = (formData) => {
        let errors = {};

        // File Type validation
        if (!formData.doctype_filetype) {
            errors.doctype_filetype = "File Type is required";
        } else if (!/^[a-zA-Z0-9.]+$/.test(formData.doctype_filetype)) {
            errors.doctype_filetype = "Invalid File Type. Only letters, numbers, and dots are allowed";
        } else if (formData.doctype_filetype.length < 2 || formData.doctype_filetype.length > 10) {
            errors.doctype_filetype = "File Type must be between 2 and 10 characters";
        }

        // File Size validation
        if (!formData.doctype_filesize) {
            errors.doctype_filesize = "File Size is required";
        }

        return errors;
    };

    return (
        <div className="modal fade" id="addFileTypeModal" tabIndex="-1" role="dialog" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title" id="exampleModalLabel">Add File</h5>
                        <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label py-1" htmlFor="file-extension">File Extension</label>
                                <input
                                    className="form-control"
                                    id="file-extension"
                                    placeholder="Title"
                                    type="text"
                                    name="doctype_filetype"
                                    value={formData.doctype_filetype}
                                    onChange={(e) => setFormData({ ...formData, doctype_filetype: e.target.value })}
                                />
                                {errors.doctype_filetype && <div className="text-danger mt-1">{errors.doctype_filetype}</div>}
                            </div>
                            {/* Size Picker */}
                            <div className="form-group mb-4">
                                <label>File Size</label>
                                <Slider
                                    value={formData.doctype_filesize}
                                    onChange={(e) => handleChange(e.value)}
                                    className="w-100 mt-2"
                                    range
                                    max={50} // Set max value to 50 (representing 50 MB)
                                    step={0.5} // Set step to 0.5
                                />
                                <div className="d-flex justify-content-between mt-2">
                                    <span>{formData.doctype_filesize && `${formData.doctype_filesize[0]} MB`}</span>
                                    <span>{formData.doctype_filesize && `${formData.doctype_filesize[1]} MB`}</span>
                                </div>
                                {errors.doctype_filesize && <div className="text-danger">{errors.doctype_filesize}</div>}
                            </div>
                            {/* Size Picker Ends */}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-primary" type="submit">Submit</button>
                            <button className="btn btn-outline-danger" data-dismiss="modal" type="button">Close</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddDocTypeFile;
