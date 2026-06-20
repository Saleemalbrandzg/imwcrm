import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { invoiceYearRangeActions } from "../../store/invoiceYearRangeSlice";

function InvoiceYearRangeCollapse({ data }) {
    const [invoice_year_range, setName] = useState("");
    const [invoice_end_year_range, setEndYear] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(invoiceYearRangeActions.addInvoiceYearRange({ invoice_year_id: obj.invoice_year_id, invoice_year_range: obj.invoice_year_range, invoice_end_year_range: obj.invoice_end_year_range }));
                setName('');
                setEndYear('');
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
        const invoice_year_id = generateId();
        try {
            postData("/invoice_year_range", { invoice_year_range, invoice_end_year_range, invoice_year_id });
        } catch (error) {
            swal("Error", "Failed to submit form. Please try again later.", "error");
        }

    }

    return (
        <div className="collapse" id="invoice_year_range">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#invoice_year_range" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label>Invoice Start Year Range</label>
                                        <input
                                            type="text"
                                            name="invoice_year_range"
                                            value={invoice_year_range}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                // Allow only positive numbers and an empty input
                                                if (/^\d*$/.test(value)) {
                                                    setName(value); // Update the state only if the input is valid
                                                }
                                            }}
                                            maxLength={3}
                                        />
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label>Invoice End Year Range</label>
                                        <input
                                            type="text"
                                            name="invoice_end_year_range"
                                            value={invoice_end_year_range}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                // Allow only positive numbers and an empty input
                                                if (/^\d*$/.test(value)) {
                                                    setEndYear(value); // Update the state only if the input is valid
                                                }
                                            }}
                                            maxLength={3}
                                        />
                                    </div>
                                    <div className="col-sm-12 col-lg-6 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
                                        </button>
                                    </div>

                                    <div className="col-sm-12 col-lg-6 form-group">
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
                </div>
            </div>
        </div>
    );
}
export default InvoiceYearRangeCollapse;
