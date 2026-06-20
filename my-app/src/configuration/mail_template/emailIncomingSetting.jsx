import { useEffect, useState } from "react";
import http from "../../services/httpService";

const EmailIncomingSettings = () => {
    const [mailForm, setForm] = useState({
        mailsetting1_hostname: "",
        mailsetting1_connection: "",
        mailsetting1_username: "",
        mailsetting1_port: "",
        mailsetting1_password: "",
        mailsetting1_sender: "",
    });

    const [errors, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const [isSiteKeyEdited, setIsSiteKeyEdited] = useState(false);  // Track if site key is edted
      // Mask function (sirf example)
      const maskKey = (key = "") => {
        if (!key) return "";
        if (key.length <= 2) return "••••";
        return key[0] + "••••" + key[key.length - 1]; // Pahli aur aakhri char visible
      };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prevState) => ({
            ...prevState,
            [name]: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
    };

    const fetchData = async () => {
        try {
            const response = await http.get("/mailincomingsetting");
            setForm(response.data[0]);
        } catch (error) {
            console.error("Error fetching mail settings:", error);
        }
    };
    useEffect(() => {
        fetchData();
    }, []);

    const postData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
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
        }
    };

    const handleSubmit1 = async (e) => {
        e.preventDefault();
        const validationErrors = validateAll(mailForm);
        if (Object.keys(validationErrors).length === 0) {
            try {
                await postData("/mailincomingsetting", mailForm);
            } catch (error) {
                // swal(
                //     "Error",
                //     "Failed to submit form. Please try again later.",
                //     "error"
                // );
                setAlert({ visible: true, message: "Failed to submit form. Please try again later.", type: "error" });
            }
        } else {
            setErrors(validationErrors);
        }
    };

    const validateAll = (formData) => {
        let errors = {};
        // Basic required field validation
        if (!formData.mailsetting1_hostname) {
            errors.mailsetting_hostname = "Hostname is Required";
        }
        if (!formData.mailsetting1_connection) {
            errors.mailsetting_connection = "Connection is Required";
        }
        if (!formData.mailsetting1_username) {
            errors.mailsetting_username = "Username is Required";
        }
        if (!formData.mailsetting1_port) {
            errors.mailsetting_port = "Port is Required";
        }
        if (!formData.mailsetting1_password) {
            errors.mailsetting_password = "Password is Required";
        }
        if (!formData.mailsetting1_sender) {
            errors.mailsetting_sender = "Sender is Required";
        }
        return errors;
    };

    return (
        <div>
            <h5 className="mb-4 ml-n1">Email Incoming Settings</h5>
            {/* Email settings form */}
            <form onSubmit={handleSubmit1}>
                {/* Input fields */}
                {/* Display error messages */}
                <div className="form-row">
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Hostname</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_hostname"
                            type="text"
                            className="form-control"
                            value={mailForm.mailsetting1_hostname}
                            onChange={handleChange}
                            placeholder=""
                        />
                        {errors.mailsetting1_hostname && (
                            <div className="text-danger">{errors.mailsetting1_hostname}</div>
                        )}
                    </div>
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Connection</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_connection"
                            type="text"
                            className="form-control"
                            value={mailForm.mailsetting1_connection}
                            onChange={handleChange}
                            placeholder=""
                        />
                        {errors.mailsetting1_connection && (
                            <div className="text-danger">{errors.mailsetting1_connection}</div>
                        )}
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Username</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_username"
                            type="text"
                            className="form-control"
                            value={mailForm.mailsetting1_username}
                            onChange={handleChange}
                            placeholder=""
                        />
                        {errors.mailsetting1_username && (
                            <div className="text-danger">{errors.mailsetting1_username}</div>
                        )}
                    </div>
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Port</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_port"
                            type="text"
                            className="form-control"
                            value={mailForm.mailsetting1_port}
                            onChange={handleChange}
                            placeholder=""
                        />
                        {errors.mailsetting1_port && (
                            <div className="text-danger">{errors.mailsetting1_port}</div>
                        )}
                    </div>
                </div>
                <div className="form-row">
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Password</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_password"
                            type="password"
                            className="form-control"
                            placeholder={isSiteKeyEdited ? mailForm.mailsetting1_password : maskKey(mailForm.mailsetting1_password)}  // Show masked or full based on edit
                            value={isSiteKeyEdited ? mailForm.mailsetting1_password : ""}  // Empty value, unless edited
                            onChange={(e) => {
                                setIsSiteKeyEdited(true);  // Mark as edited when user starts typing
                                handleChange(e);  // Update state with full value
                            }}
                        />
                        {errors.mailsetting1_password && (
                            <div className="text-danger">{errors.mailsetting1_password}</div>
                        )}
                    </div>
                    <div className="form-group col-lg-2 col-6">
                        <label className="pt-2">Sender</label>
                    </div>
                    <div className="form-group col-lg-4 col-6">
                        <input
                            name="mailsetting1_sender"
                            type="text"
                            className="form-control"
                            value={mailForm.mailsetting1_sender}
                            onChange={handleChange}
                            placeholder=""
                        />
                        {errors.mailsetting1_sender && (
                            <div className="text-danger">{errors.mailsetting1_sender}</div>
                        )}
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
                                            <i className="fas fa-exclamation-circle"></i> Error!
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
                <div className="form-row float-right">
                    <div className="form-group col-12">
                        <button type="submit" className="btn btn-primary">
                            Save Incoming Email Settings
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default EmailIncomingSettings;
