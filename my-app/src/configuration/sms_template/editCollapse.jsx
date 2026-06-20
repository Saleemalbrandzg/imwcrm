import React, { useEffect, useState } from "react";
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { smsActions } from "../../store/sms_template";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";

const SMSCollapse = ({ smstemplate_id, data }) => {
    const findIndex = smstemplate_id && data.findIndex((ele) => ele.smstemplate_id === smstemplate_id);
    const smsTemplate = data[findIndex];
    const dispatch = useDispatch();
    const [errors, setErrors] = useState({});
    const [editorData, setEditorData] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const [formData, setFormData] = useState({
        smstemplate_subject: '',
        smstemplate_paragraph: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: '' // Clear error on change
        }));
    };

    useEffect(() => {
        if (smsTemplate) {

            setFormData({
                smstemplate_subject: smsTemplate.smstemplate_subject,
                smstemplate_paragraph: smsTemplate.smstemplate_paragraph,
            });

            // Set CKEditor data
            if (smsTemplate.smstemplate_paragraph) {
                setEditorData(smsTemplate.smstemplate_paragraph);
            }
        }
    }, [smsTemplate]);

    // Function to send PUT request to update data
    const handleUpdate = async (e) => {
        e.preventDefault();
        console.log(formData)
        const validationErrors = validateAll(formData);
        if (Object.keys(validationErrors).length === 0) {
            try {
                // Update the date_modified to the current date and time
                const currentDate = new Date();
                formData.date_modified = currentDate;
                formData.smstemplate_paragraph = editorData;

                // Send PUT request with updated data
                const response = await http.put(`/smstemplate/${smstemplate_id}`, formData);
                if (response.status === 200) {
                    // If update is successful, show success message
                    // swal("Success!", response.data.message, "success");
                    setAlert({ visible: true, message: response.data.message, type: "success" });
                    dispatch(smsActions.updateSMS({
                        smstemplate_id: smstemplate_id, // Assuming have city_id
                        smstemplate_subject: formData.smstemplate_subject,
                        smstemplate_paragraph: editorData,
                        date_modified: currentDate
                    }));
                    // Collapse the form after successful submission
                    // document.getElementById("smsTemplate-1").classList.remove("show");
                } else if (response.status === 400) {
                    // If there's a validation error, show error message
                    // swal("Oops", response.data.message, "error");
                    setAlert({ visible: true, message: response.data.message, type: "warning" });
                }
            } catch (ex) {
                // swal("Oops", "SMS Template already exists", "error");
                setAlert({ visible: true, message: "SMS Template already exists", type: "error" });
            }
        } else {
            setErrors(validationErrors);
        }
    };

    const validateAll = (formData) => {
        let errors = {};
        // Basic required field validation
        if (!formData.smstemplate_subject) {
            errors.smstemplate_subject = "Subject is required";
        }
        if (!formData.smstemplate_paragraph) {
            errors.smstemplate_paragraph = "Paragraph is required";
        }
        return errors;
    }

    return (
        <div className="collapse" id="smsTemplate-1">
            <div className="card mb-4">
                <div className="card-body">
                    <h6 className="d-inline-block mb-3"><b>Template Name:</b> {smstemplate_id && smsTemplate.smstemplate_subject}</h6>
                    <button type="button" className="close" aria-label="Close" data-target="#smsTemplate-1" data-toggle="collapse" aria-expanded="true">
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <div className="form-row">
                        <div className="form-group col-md-6">
                            <label htmlFor="subject">Subject</label>
                            <input type="text" className="form-control" id="subject" placeholder="Enter Subject" name="smstemplate_subject" value={formData.smstemplate_subject} onChange={handleChange} />
                            {errors.smstemplate_subject && <div className="text-danger">{errors.smstemplate_subject}</div>}
                        </div>
                    </div>
                    <CKEditor
                        editor={ClassicEditor}
                        data={editorData} // Use editorData state here
                        onChange={(event, editor) => {
                            const data = editor.getData();
                            setEditorData(data); // Update editorData state
                        }}
                    />
                    {errors.smstemplate_paragraph && <div className="text-danger">{errors.smstemplate_paragraph}</div>}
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
                    <div className="form-row float-right mt-2">
                        <div className="form-group col-md-6">
                            <button type="submit" className="btn btn-primary btn-multiple-state" onClick={handleUpdate}>Update</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SMSCollapse;
