import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { invoiceYearRangeActions } from "../../store/invoiceYearRangeSlice";

function InvoiceYearRangeEditCollapse({ data, invoice_year_id }) {
    const [invoice_year_range, setName] = useState("");
    const [invoice_end_year_range, setEndYear] = useState("");

    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = invoice_year_id && data.findIndex((ele) => ele.invoice_year_id === invoice_year_id);

    const invoice = data[findIndex];

    useEffect(() => {
        if (invoice) {
            setName(invoice.invoice_year_range);
            setEndYear(invoice.invoice_end_year_range);
        }
    }, [invoice]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(invoiceYearRangeActions.updateInvoiceYearRange({ invoice_year_id: invoice_year_id, invoice_year_range: obj.invoice_year_range, invoice_end_year_range: obj.invoice_end_year_range }));
                // Collapse the form after successful submission
                // document.getElementById("edit-department").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                // swal("Oops", ex.response.data.message, "error");
                setAlert({ visible: true, message: ex.response.data.message, type: "error" });
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        putData(`/invoice_year_range/${invoice.invoice_year_id}`, { invoice_year_range, invoice_end_year_range });
    };

    return (
        <div className="collapse" id="edit_invoice_year_range">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit_invoice_year_range" data-toggle="collapse" aria-expanded="true">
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
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state">
                                            Update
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
export default InvoiceYearRangeEditCollapse;
