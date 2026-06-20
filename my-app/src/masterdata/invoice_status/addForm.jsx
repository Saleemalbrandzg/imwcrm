import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { invoiceStatusActions } from "../../store/invoice_statusSlice";

function InvoiceStatusCollapse({ data }) {
    const [invoice_status, setName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateNewDepartmentId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(invoiceStatusActions.addInvoiceStatus({ invoice_id: obj.invoice_id, invoice_status: obj.invoice_status }));
                setName('');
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
        const invoice_id = generateNewDepartmentId();

        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/invoice_status",  { invoice_status, invoice_id });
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
        errors.invoice_status = handleName(invoice_status);
        return errors;
    };
    const handleName = (invoice_status) => {
        // Check if the department name is empty
        if (!invoice_status.trim()) {
            return "Invoice Status is Required";
        }
        // Check if the department name exceeds 40 characters
        if (invoice_status.length > 50) {
            return "Invoice Status should be less than 50 characters";
        }

        // Regular expression to allow all characters except certain special characters used in SQL injection
        const sqlInjectionPattern = /['";\\<>]/; // Add any other special characters you want to disallow
        if (sqlInjectionPattern.test(invoice_status)) {
            return "Invoice Status contains invalid characters.";
        }

        // Updated regular expression to allow capital letters, spaces, special characters like '&', '(', ')', '-', ',', and digits
        const namePattern = /^[A-Za-z0-9\s&(),-]*[A-Z][A-Za-z0-9\s&(),-]*$/;
        // Validate the department name
        if (!namePattern.test(invoice_status)) {
            return "Invoice Status should start with a capital letter and contain only letters, numbers, spaces, or certain special characters.";
        }

        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "invoice_status":
                error = handleName(value);
                setErrors({ ...errorMsg, invoice_status: error });
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="invoice_status">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#invoice_status" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Invoice Status</label>
                                        <input
                                            type="text"
                                            name="invoice_status"
                                            value={invoice_status}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                setErrors({ ...errorMsg, invoice_status: '' });
                                            }}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                        />
                                        {errorMsg.invoice_status && <span className="text-danger">{errorMsg.invoice_status}</span>}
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
export default InvoiceStatusCollapse;
