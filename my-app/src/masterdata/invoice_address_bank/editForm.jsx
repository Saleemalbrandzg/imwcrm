import React, { useState, useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { addressBankActions } from "../../store/invoice_address_bank";
import http from "../../services/httpService";
import Select from 'react-select';
import JoditEditor from 'jodit-react';

function InvoiceAddressBankEditCollapse({ data, invoice_address_bank_id, currency }) {
    const [formData, setFormData] = useState({
        invoice_address_bank_id: '',
        tax_reg_adrress: '',
        invoice_reg_adrress: '',
        corporate_adrress: '',
        bank_detail: '',
        service_invoice: '',
        SAC_HSN_Code: '',
        complaint_detail: '',
        CGST: '',
        SGST: '',
        IGST: '',
        service_state: '',
        state_code: '',
        GST_No: ''
    });
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
        enter: 'DIV', // Makes new lines use <div> instead of <p>
    }), []);

    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [filteredStates, setFilteredStates] = useState([]);

    const findIndex = invoice_address_bank_id && data.findIndex((ele) => ele.invoice_address_bank_id === invoice_address_bank_id);

    const addressBank = data[findIndex];

    useEffect(() => {
        if (invoice_address_bank_id) {
            // Initialize form data with default values or values from props
            const initialFormData = {
                tax_reg_adrress: addressBank.tax_reg_adrress || '',
                invoice_reg_adrress: addressBank.invoice_reg_adrress || '',
                corporate_adrress: addressBank.corporate_adrress || '',
                bank_detail: addressBank.bank_detail || '',
                service_invoice: addressBank.service_invoice || '',
                SAC_HSN_Code: addressBank.SAC_HSN_Code || '',
                complaint_detail: addressBank.complaint_detail || '',
                CGST: addressBank.CGST || '',
                SGST: addressBank.SGST || '',
                IGST: addressBank.IGST || '',
                service_state: addressBank.service_state || '',
                state_code: addressBank.state_code || '',
                GST_No: addressBank.GST_No || '',
            };

            // Update form data for mobile and contact person mobile
            const updatedFormData = {
                ...initialFormData
            };

            // Set form data with updated values
            setFormData(updatedFormData);
        }
    }, [invoice_address_bank_id]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });

                dispatch(addressBankActions.updateAddressBank({
                    invoice_address_bank_id: obj.invoice_address_bank_id, // Assuming have city_id
                    tax_reg_adrress: obj.tax_reg_adrress,
                    invoice_reg_adrress: obj.invoice_reg_adrress,
                    corporate_adrress: obj.corporate_adrress,
                    bank_detail: obj.bank_detail,
                    service_invoice: obj.service_invoice,
                    SAC_HSN_Code: obj.SAC_HSN_Code,
                    complaint_detail: obj.complaint_detail,
                    CGST: obj.CGST,
                    SGST: obj.SGST,
                    IGST: obj.IGST,
                    service_state: obj.service_state,
                    state_code: obj.state_code,
                    GST_No: obj.GST_No,
                }));
                // Collapse the form after successful submission
                // document.getElementById("edit-city").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", "response.data.message", "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", "Duplicate City not allowed", "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/invoice_address_bank/${addressBank.invoice_address_bank_id}`, { invoice_address_bank_id: invoice_address_bank_id, tax_reg_adrress: formData.tax_reg_adrress, invoice_reg_adrress: formData.invoice_reg_adrress, corporate_adrress: formData.corporate_adrress, bank_detail: formData.bank_detail, service_invoice: formData.service_invoice, SAC_HSN_Code: formData.SAC_HSN_Code, complaint_detail: formData.complaint_detail, CGST: formData.CGST, SGST: formData.SGST, IGST: formData.IGST, service_state: formData.service_state, state_code: formData.state_code, GST_No: formData.GST_No });
        } else {
            setErrors(errors);
        }
    };

    // const handleChange = (e) => {
    //     const { name, value } = e.target;
    //     if (name === "city_name") {
    //         setCityName(value);
    //         setErrors({ ...errorMsg, city_name: "" });
    //     }
    // };

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.tax_reg_adrress = handleRegisterAddress(formData.tax_reg_adrress);
        errors.invoice_reg_adrress = handleCustomerAddress(formData.invoice_reg_adrress);
        errors.corporate_adrress = handleCorporateAddress(formData.corporate_adrress);
        errors.bank_detail = handleBankDetail(formData.bank_detail);
        errors.service_invoice = hanldeServiceInvoice(formData.service_invoice);
        errors.SAC_HSN_Code = handleSACHSNCode(formData.SAC_HSN_Code);
        errors.service_state = handleServiceState(formData.service_state);
        return errors;
    }

    const handleRegisterAddress = (tax_reg_adrress) => {
        if (!tax_reg_adrress) {
            return "Tax Register Address is required";
        }
        return "";
    }

    const handleCustomerAddress = (invoice_reg_adrress) => {
        if (!invoice_reg_adrress) {
            return "Invoice Register Address is required";
        }
        return "";
    }

    const handleCorporateAddress = (corporate_adrress) => {
        if (!corporate_adrress) {
            return "Corporate Address is Required";
        }
        return "";
    }
    const handleBankDetail = (bank_detail) => {
        if (!bank_detail) {
            return "Bank Detail is Required";
        }
        return "";
    }
    const hanldeServiceInvoice = (service_invoice) => {
        if (!service_invoice) {
            return "Service(Invoice) is Required";
        }
        return "";
    }
    const handleSACHSNCode = (SAC_HSN_Code) => {
        if (!SAC_HSN_Code) {
            return "SAC/HSN Code is Required";
        }
        return "";
    }

    const handleServiceState = (service_state) => {
        if (!service_state) {
            return "Service State is Required";
        }
        return "";
    }

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "tax_reg_adrress":
                error = handleRegisterAddress(value);
                setErrors({ ...errorMsg, tax_reg_adrress: error });
                break;
            case "invoice_reg_adrress":
                error = handleCustomerAddress(value);
                setErrors({ ...errorMsg, invoice_reg_adrress: error });
                break;
            case "corporate_adrress":
                error = handleCorporateAddress(value);
                setErrors({ ...errorMsg, SGST: error });
                break;
            case "bank_detail":
                error = handleBankDetail(value);
                setErrors({ ...errorMsg, bank_detail: error });
                break;
            case "service_invoice":
                error = hanldeServiceInvoice(value);
                setErrors({ ...errorMsg, service_invoice: error });
                break;
            case "SAC_HSN_Code":
                error = handleSACHSNCode(value);
                setErrors({ ...errorMsg, SAC_HSN_Code: error });
                break;
            case "service_state":
                error = handleServiceState(value);
                setErrors({ ...errorMsg, service_state: error });
                break;
            default:
                break;
        }
    }

    // const handleCurrencySelect = (selectedOption) => {
    //     setFormData({ ...formData, currency: selectedOption.value });
    //     setErrors({ ...errorMsg, currency: "" });
    // };

    // const handleStateSelect = (selectedOption) => {
    //     setFormData({ ...formData, state_name: selectedOption.value });
    //     setErrors({ ...errorMsg, state_name: "" });
    // };

    // const currencyOptions = currency
    //     .sort((a, b) => a.currency_name.localeCompare(b.currency_name))
    //     .map(curr => ({
    //         label: curr.currency_name,
    //         value: curr.currency_name
    //     }));


    // CSS Starts for Select Dropdown**********************************************
    const customStyles1 = {
        control: (provided) => ({
            ...provided,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menu: (provided) => ({
            ...provided,
            marginTop: 0,
            borderRadius: 0,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menuList: (provided) => ({
            ...provided,
            padding: 0,
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isFocused ? '#009788' : '#fff',
            color: '#333',
        }),
    };
    // CSS Ends for Select Dropdown**********************************************
    return (
        <div className="collapse" id="edit-addressBank">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-addressBank" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Tax Registered Address</label>
                                        <JoditEditor
                                            value={formData.tax_reg_adrress} // Use formData state for paragraph content
                                            config={config}
                                            tabIndex={1} // tabIndex of textarea
                                            onBlur={newContent => setFormData({ ...formData, tax_reg_adrress: newContent })} // Update state on blur
                                            onChange={(content) => {
                                                setFormData({ ...formData, tax_reg_adrress: content });
                                            }}
                                        />
                                        {errorMsg.tax_reg_adrress && <span className="text-danger">{errorMsg.tax_reg_adrress}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Invoice Registered Address</label>
                                        <JoditEditor
                                            value={formData.invoice_reg_adrress} // Use formData state for paragraph content
                                            config={config}
                                            tabIndex={1} // tabIndex of textarea
                                            onBlur={newContent => setFormData({ ...formData, invoice_reg_adrress: newContent })} // Update state on blur
                                            onChange={(content) => {
                                                setFormData({ ...formData, invoice_reg_adrress: content });
                                            }}
                                        />
                                        {errorMsg.invoice_reg_adrress && <span className="text-danger">{errorMsg.invoice_reg_adrress}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Corporate Address</label>
                                        <JoditEditor
                                            value={formData.corporate_adrress} // Use formData state for paragraph content
                                            config={config}
                                            tabIndex={1} // tabIndex of textarea
                                            onBlur={newContent => setFormData({ ...formData, corporate_adrress: newContent })} // Update state on blur
                                            onChange={(content) => {
                                                setFormData({ ...formData, corporate_adrress: content });
                                            }}
                                        />
                                        {errorMsg.corporate_adrress && <span className="text-danger">{errorMsg.corporate_adrress}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Bank Detail</label>
                                        <JoditEditor
                                            value={formData.bank_detail} // Use formData state for paragraph content
                                            config={config}
                                            tabIndex={1} // tabIndex of textarea
                                            onBlur={newContent => setFormData({ ...formData, bank_detail: newContent })} // Update state on blur
                                            onChange={(content) => {
                                                setFormData({ ...formData, bank_detail: content });
                                            }}
                                        />
                                        {errorMsg.bank_detail && <span className="text-danger">{errorMsg.bank_detail}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Service(Invoice)</label>
                                        <input
                                            type="text"
                                            name="service_invoice"
                                            value={formData.service_invoice}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setFormData({ ...formData, service_invoice: e.target.value });
                                                setErrors({ ...errorMsg, service_invoice: "" });
                                            }} // Update reg_adrress in the form data state
                                            onBlur={(e) => {
                                                const error = hanldeServiceInvoice(e.target.value);
                                                setErrors({ ...errorMsg, service_invoice: error });
                                            }}
                                        />
                                        {errorMsg.service_invoice && <span className="text-danger">{errorMsg.service_invoice}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">SAC/HSN Code</label>
                                        <input
                                            type="text"
                                            name="SAC_HSN_Code"
                                            value={formData.SAC_HSN_Code}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setFormData({ ...formData, SAC_HSN_Code: e.target.value });
                                                setErrors({ ...errorMsg, SAC_HSN_Code: "" });
                                            }} // Update reg_adrress in the form data state
                                            onBlur={(e) => {
                                                const error = handleSACHSNCode(e.target.value);
                                                setErrors({ ...errorMsg, service_invoice: error });
                                            }}
                                        />
                                        {errorMsg.SAC_HSN_Code && <span className="text-danger">{errorMsg.SAC_HSN_Code}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">State Code</label>
                                        <input
                                            type="text"
                                            name="state_code"
                                            value={formData.state_code}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                // Allow only numbers, up to 4 digits, and an optional decimal part
                                                if (/^\d{0,4}(\.\d{0,2})?$/.test(value)) {
                                                    setFormData({ ...formData, state_code: value });
                                                    setErrors({ ...errorMsg, state_code: "" }); // Clear any error messages
                                                }
                                            }}
                                        />
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">GST No.</label>
                                        <input
                                            type="text"
                                            name="GST_No"
                                            value={formData.GST_No}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setFormData({ ...formData, GST_No: e.target.value });
                                                // setErrors({ ...errorMsg, service_state: "" });
                                            }} // Update reg_adrress in the form data state
                                        />
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Service State</label>
                                        <input
                                            type="text"
                                            name="service_state"
                                            value={formData.service_state}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setFormData({ ...formData, service_state: e.target.value });
                                                setErrors({ ...errorMsg, service_state: "" });
                                            }} // Update reg_adrress in the form data state
                                            onBlur={(e) => {
                                                const error = handleServiceState(e.target.value);
                                                setErrors({ ...errorMsg, service_state: error });
                                            }}
                                        />
                                        {errorMsg.service_state && <span className="text-danger">{errorMsg.service_state}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="CGST">CGST</label>
                                        <input
                                            type="text"
                                            name="CGST"
                                            value={formData.CGST}
                                            className="form-control"
                                            disabled={formData.IGST.trim() !== ""} // Disable if IGST has a value
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (/^\d{0,3}%?$/.test(value)) {
                                                    const updatedValue = value.includes('%') ? value : value + '%';
                                                    setFormData({ ...formData, CGST: updatedValue });
                                                    setErrors({ ...errorMsg, CGST: "" });
                                                }
                                            }}
                                        />
                                    </div>

                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="SGST">SGST</label>
                                        <input
                                            type="text"
                                            name="SGST"
                                            value={formData.SGST}
                                            className="form-control"
                                            disabled={formData.IGST.trim() !== ""} // Disable if IGST has a value
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (/^\d{0,3}%?$/.test(value)) {
                                                    const updatedValue = value.includes('%') ? value : value + '%';
                                                    setFormData({ ...formData, SGST: updatedValue });
                                                    setErrors({ ...errorMsg, SGST: "" });
                                                }
                                            }}
                                        />
                                    </div>

                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="IGST">IGST</label>
                                        <input
                                            type="text"
                                            name="IGST"
                                            value={formData.IGST}
                                            className="form-control"
                                            disabled={formData.CGST.trim() !== "" || formData.SGST.trim() !== ""} // Disable if either CGST or SGST has a value
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (/^\d{0,3}%?$/.test(value)) {
                                                    const updatedValue = value.includes('%') ? value : value + '%';
                                                    setFormData({ ...formData, IGST: updatedValue });
                                                    setErrors({ ...errorMsg, IGST: "" });
                                                }
                                            }}
                                        />
                                    </div>

                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Complaint Details</label>
                                        <JoditEditor
                                            value={formData.complaint_detail}
                                            config={config}
                                            tabIndex={1}
                                            onBlur={newContent => setFormData({ ...formData, complaint_detail: newContent })}
                                            onChange={(content) => {
                                                setFormData({ ...formData, complaint_detail: content });
                                            }}
                                        />
                                        {/* {errorMsg.complaint_detail && <span className="text-danger">{errorMsg.complaint_detail}</span>} */}
                                    </div>

                                    <div className="col-sm-12 col-lg-3 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state">
                                            Update
                                        </button>
                                    </div>
                                    <div className="col-md-12 col-lg-6 form-group">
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
export default InvoiceAddressBankEditCollapse;

