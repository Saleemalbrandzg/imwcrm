import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";

function SMSSetting({ smsSetting }) {
    const [smsForm, setForm] = useState({
        smssetting_id: "",
        smssetting_APIKey: "",
        smssetting_sender: "",
    });

    useEffect(() => {
        if (smsSetting.length > 0) {
            const updatedData = {
                smssetting_id: smsSetting[0].smssetting_id || "",
                smssetting_APIKey: smsSetting[0].smssetting_APIKey || "",
                smssetting_sender: smsSetting[0].smssetting_sender || ""
            };
            setForm(updatedData);  // Set the form state with the updated data
        }
    }, [smsSetting]);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [isAPIKeyEdited, setIsAPIKeyEdited] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prevState => ({
            ...prevState,
            [name]: value
        }));
        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: '' // Clear error on change
        }));
    };

    const puData = async (url, obj) => {
        try {
            const response = await http.put(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        } finally {
            setLoading(false);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateAll(smsForm);
        if (Object.keys(validationErrors).length === 0) {
            try {
                setLoading(true);
                await puData(`/smssetting/${smsForm.smssetting_id}`, smsForm);
            } catch (error) {
                // swal("Error", "Failed to submit form. Please try again later.", "error");
                setAlert({ visible: true, message: "Failed to submit form. Please try again later.", type: "error" });
            }
        } else {
            setErrors(validationErrors);
        }
    }

    const validateAll = (formData) => {
        let errors = {};
        if (!formData.smssetting_APIKey) {
            errors.smssetting_APIKey = "API Key is required";
        }
        if (!formData.smssetting_sender) {
            errors.smssetting_sender = "Sender is required";
        }
        return errors;
    }

    // Function to mask the key, showing only the last 4 characters
    const maskKey = (key) => {
        return '..........'.concat(key.slice(-4));
    };

    return (
        <div className="col-12">
            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="mb-4">Settings</h5>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="col-sm-12 col-lg-4 form-group">
                                <label htmlFor="">API Key</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="APIKey"
                                    name="smssetting_APIKey"
                                    placeholder="Enter API Key"
                                    value={isAPIKeyEdited ? smsForm.smssetting_APIKey : maskKey(smsForm.smssetting_APIKey)}
                                    onChange={(e) => {
                                        setIsAPIKeyEdited(true);  // Set isAPIKeyEdited to true
                                        handleChange(e);  // Call handleChange to update form values
                                    }}
                                />
                                {errors.smssetting_APIKey && <div className="text-danger">{errors.smssetting_APIKey}</div>}
                            </div>
                            <div className="col-sm-12 col-lg-4 form-group">
                                <label htmlFor="">Sender</label>
                                <input id="sender" type="text" className="form-control" name="smssetting_sender" value={smsForm.smssetting_sender} placeholder="Enter Sender" onChange={handleChange} />
                                {errors.smssetting_sender && <div className="text-danger">{errors.smssetting_sender}</div>}
                            </div>
                            <div className="col-sm-12 col-lg-4 form-group mt-4">
                                <button className="btn btn-primary btn-multiple-state" onClick={handleSubmit}>{loading ? <span className="spinner-border spinner-border-sm"></span> : 'Save SMS Settings'}</button>
                            </div>
                            <div className="col-md-12 col-lg-4 form-group">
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
                        </div>
                    </form>
                </div>
            </div>
        </div >
    )
}
export default SMSSetting;
