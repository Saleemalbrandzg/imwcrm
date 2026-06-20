import { useEffect, useState } from "react";
import http from "../../services/httpService";
import EmailIncomingSettings from "./emailIncomingSetting";

const EmailSettings = () => {
  const [mailForm, setForm] = useState({
    mailsetting_hostname: "",
    mailsetting_connection: "",
    mailsetting_username: "",
    mailsetting_port: "",
    mailsetting_password: "",
    mailsetting_sender: "",
  });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [isSiteKeyEdited, setIsSiteKeyEdited] = useState(false);  // Track if site key is edited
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
      const response = await http.get("/mailsetting");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll(mailForm);
    if (Object.keys(validationErrors).length === 0) {
      try {
        await postData("/mailsetting", mailForm);
      } catch (error) {
        // swal(
        //   "Error",
        //   "Failed to submit form. Please try again later.",
        //   "error"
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
    if (!formData.mailsetting_hostname) {
      errors.mailsetting_hostname = "Hostname is Required";
    }
    if (!formData.mailsetting_connection) {
      errors.mailsetting_connection = "Connection is Required";
    }
    if (!formData.mailsetting_username) {
      errors.mailsetting_username = "Username is Required";
    }
    if (!formData.mailsetting_port) {
      errors.mailsetting_port = "Port is Required";
    }
    if (!formData.mailsetting_password) {
      errors.mailsetting_password = "Password is Required";
    }
    if (!formData.mailsetting_sender) {
      errors.mailsetting_sender = "Sender is Required";
    }
    return errors;
  };

  return (
    <>
      <div>
        <h5 className="mb-4 ml-n1">Email Outgoing Settings</h5>
        {/* Email settings form */}
        <form onSubmit={handleSubmit}>
          {/* Input fields */}
          {/* Display error messages */}
          <div className="form-row">
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Hostname</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_hostname"
                type="text"
                className="form-control"
                value={mailForm.mailsetting_hostname}
                onChange={handleChange}
                placeholder=""
              />
              {errors.mailsetting_hostname && (
                <div className="text-danger">{errors.mailsetting_hostname}</div>
              )}
            </div>
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Connection</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_connection"
                type="text"
                className="form-control"
                value={mailForm.mailsetting_connection}
                onChange={handleChange}
                placeholder=""
              />
              {errors.mailsetting_connection && (
                <div className="text-danger">{errors.mailsetting_connection}</div>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Username</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_username"
                type="text"
                className="form-control"
                value={mailForm.mailsetting_username}
                onChange={handleChange}
                placeholder=""
              />
              {errors.mailsetting_username && (
                <div className="text-danger">{errors.mailsetting_username}</div>
              )}
            </div>
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Port</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_port"
                type="text"
                className="form-control"
                value={mailForm.mailsetting_port}
                onChange={handleChange}
                placeholder=""
              />
              {errors.mailsetting_port && (
                <div className="text-danger">{errors.mailsetting_port}</div>
              )}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Password</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_password"
                type="password"
                className="form-control"
                placeholder={isSiteKeyEdited ? mailForm.mailsetting_password : maskKey(mailForm.mailsetting_password)}  // Show masked or full based on edit
                value={isSiteKeyEdited ? mailForm.mailsetting_password : ""}  // Empty value, unless edited
                onChange={(e) => {
                    setIsSiteKeyEdited(true);  // Mark as edited when user starts typing
                    handleChange(e);  // Update state with full value
                }}
              />
              {errors.mailsetting_password && (
                <div className="text-danger">{errors.mailsetting_password}</div>
              )}
            </div>
            <div className="form-group col-lg-2 col-6">
              <label className="pt-2">Sender</label>
            </div>
            <div className="form-group col-lg-4 col-6">
              <input
                name="mailsetting_sender"
                type="text"
                className="form-control"
                value={mailForm.mailsetting_sender}
                onChange={handleChange}
                placeholder=""
              />
              {errors.mailsetting_sender && (
                <div className="text-danger">{errors.mailsetting_sender}</div>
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
                Save Outgoing Email Settings
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="mt-4">
        <EmailIncomingSettings />
      </div>
    </>
  );
};

export default EmailSettings;
