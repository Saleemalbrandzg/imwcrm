import React, { useState, useEffect, useMemo } from 'react';
import JoditEditor from 'jodit-react';
import http from "../../services/httpService";
import swal from "sweetalert"; // Make sure to import sweetalert

const TestMail = () => {
  const [formData, setFormData] = useState({
    test_mail_email: "",
    mailtemplate_subject: "",
    mailtemplate_paragraph: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "", // Clear error on change
    }));
  };

  const postData = async (url, obj) => {
    try {
      const response = await http.post(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (error) {
      // swal("Oops", "An error occurred while processing your request", "error");
      setAlert({ visible: true, message: "An error occurred while processing your request", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll(formData);
    if (Object.keys(validationErrors).length === 0) {
      setLoading(true);
      await postData("/testMail", formData);
      setFormData({
        test_mail_email: "",
        mailtemplate_subject: "",
        mailtemplate_paragraph: "",
      });
    } else {
      setErrors(validationErrors);
    }
  };

  const validateAll = (formData) => {
    let errors = {};
    // Basic required field validation
    if (!formData.test_mail_email) {
      errors.test_mail_email = "E-mail is Required";
    } else if (!/\S+@\S+\.\S+/.test(formData.test_mail_email)) {
      errors.test_mail_email = "Invalid e-mail address";
    }
    if (!formData.mailtemplate_subject) {
      errors.mailtemplate_subject = "Subject is Required";
    }
    if (!formData.mailtemplate_paragraph) {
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
    <>
      <form onSubmit={handleSubmit}>
        <h5 className="mb-4 ml-n1">Send a Test</h5>
        {/* Test mail form */}
        <div className="form-row">
          <div className="form-group col-lg-2 col-6">
            <label className="pt-2">Email</label>
          </div>
          <div className="form-group col-lg-4 col-6">
            <input
              type="email"
              className="form-control"
              id="test_mail_email"
              placeholder="Enter E-mail"
              name="test_mail_email"
              onChange={handleChange}
              value={formData.test_mail_email} // Add value attribute
            />
            {errors.test_mail_email && (
              <div className="text-danger">{errors.test_mail_email}</div>
            )}
          </div>
          <div className="form-group col-lg-2 col-6">
            <label className="pt-2">Subject</label>
          </div>
          <div className="form-group col-lg-4 col-6">
            <input
              type="text"
              className="form-control"
              id="subject"
              placeholder="Enter Subject"
              name="mailtemplate_subject"
              value={formData.mailtemplate_subject}
              onChange={handleChange}
            />
            {errors.mailtemplate_subject && (
              <div className="text-danger">{errors.mailtemplate_subject}</div>
            )}
          </div>
        </div>

        <JoditEditor
          value={formData.mailtemplate_paragraph} // Use formData state for paragraph content
          config={config}
          tabIndex={1} // tabIndex of textarea
          onBlur={newContent => setFormData({ ...formData, mailtemplate_paragraph: newContent })} // Update state on blur
          onChange={(content) => {
            setFormData({ ...formData, mailtemplate_paragraph: content });
            setErrors((prevErrors) => ({
              ...prevErrors,
              mailtemplate_paragraph: "", // Clear error on change
            }));
          }}
        />

        {errors.mailtemplate_paragraph && (
          <div className="text-danger">{errors.mailtemplate_paragraph}</div>
        )}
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
          <div className="form-group col-12">
            <button type="submit" className="btn btn-primary btn-multiple-state">
              {loading ? <span class="spinner-border spinner-border-sm"></span> : 'Send Email'}
            </button>
          </div>
        </div>
      </form>
    </>
  );
};
export default TestMail;
