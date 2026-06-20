import React, { useState, useEffect, useMemo } from 'react';
import JoditEditor from 'jodit-react';
import { mailTemplateActions } from "../../store/mail_template";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import swal from 'sweetalert'; // Make sure you have swal imported

const TemplateCollapse = ({ mailtemplate_id, data }) => {
    const findIndex = mailtemplate_id && data.findIndex((ele) => ele.mailtemplate_id === mailtemplate_id);
    const emailTemplate = data[findIndex];
    const dispatch = useDispatch();
    const [errors, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const [formData, setFormData] = useState({
        mailtemplate_subject: '',
        mailtemplate_paragraph: '',
    });

    // Initialize editor data with emailTemplate if available
    const [editorData, setEditorData] = useState(emailTemplate?.mailtemplate_paragraph || "");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: '', // Clear error on change
        }));
    };

    useEffect(() => {
        if (emailTemplate) {
            const initialFormData = {
                mailtemplate_subject: emailTemplate.mailtemplate_subject || "",
                mailtemplate_paragraph: emailTemplate.mailtemplate_paragraph || "",
            };
            setFormData(prevState => ({
                ...prevState,
                ...initialFormData,
            }));

            // Set editor data
            setEditorData(emailTemplate.mailtemplate_paragraph || "");
        }
    }, [emailTemplate]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        const validationErrors = validateAll(formData);
        if (Object.keys(validationErrors).length === 0) {
            try {
                const currentDate = new Date();
                const updatedFormData = {
                    ...formData,
                    date_modified: currentDate,
                    mailtemplate_paragraph: editorData,
                };

                const response = await http.put(`/mailtemplate/${mailtemplate_id}`, updatedFormData);
                if (response.status === 200) {
                    // swal("Success!", response.data.message, "success");
                    setAlert({ visible: true, message: response.data.message, type: "success" });
                    dispatch(mailTemplateActions.updateMailTemplate({
                        mailtemplate_id,
                        mailtemplate_subject: updatedFormData.mailtemplate_subject,
                        mailtemplate_paragraph: editorData,
                        date_modified: currentDate,
                    }));
                    // document.getElementById("emailTemplate-1").classList.remove("show");
                } else if (response.status === 400) {
                    // swal("Oops", response.data.message, "error");
                    setAlert({ visible: true, message: response.data.message, type: "warning" });
                }
            } catch (ex) {
                console.error(ex);
                // swal("Oops", "An error occurred while processing your request", "error");
                setAlert({ visible: true, message: "An error occurred while processing your request", type: "error" });
            }
        } else {
            setErrors(validationErrors);
        }
    };

    const validateAll = (formData) => {
        let errors = {};
        if (!formData.mailtemplate_subject) {
            errors.mailtemplate_subject = "Subject is Required";
        }
        if (!editorData) {
            errors.mailtemplate_paragraph = "Paragraph is Required";
        }
        return errors;
    };

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
        enter: 'DIV', // Makes new lines use <div> instead of <p>
    }), []);

    return (
        <div className="collapse" id="emailTemplate-1">
            <div className="card mb-4">
                <div className="card-body">
                    <h6 className="d-inline-block mb-3">
                        <b>Template Name:</b> {mailtemplate_id && emailTemplate.mailtemplate_subject}
                    </h6>
                    <button type="button" className="close" aria-label="Close" data-target="#emailTemplate-1" data-toggle="collapse" aria-expanded="true">
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <div className="form-row">
                        <div className="form-group col-md-6">
                            <label htmlFor="subject">Subject</label>
                            <input
                                type="text"
                                className="form-control"
                                id="subject"
                                placeholder="Enter Subject"
                                name="mailtemplate_subject"
                                value={formData.mailtemplate_subject || ""}
                                onChange={handleChange}
                                disabled
                            />
                            {errors.mailtemplate_subject && <div className="text-danger">{errors.mailtemplate_subject}</div>}
                        </div>
                    </div>

                    <JoditEditor
                        value={editorData} // Use editorData state here
                        config={config}
                        tabIndex={1} // tabIndex of textarea
                        onBlur={newContent => setEditorData(newContent)} // Update state on blur
                        onChange={(content) => {
                            setEditorData(content); // Update editorData state on change
                        }}
                    />
                    {errors.mailtemplate_paragraph && <div className="text-danger">{errors.mailtemplate_paragraph}</div>}
                    {/* <div className="col-12 form-group"> */}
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
                    {/* </div> */}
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

export default TemplateCollapse;
