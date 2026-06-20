import React, { useEffect, useState } from 'react';
import http from "../../src/services/httpService";
import Select from 'react-select';

function ContactDetails({ alert, setAlert, decoded, patient, datas, onHandleSubmit, loading1, setLoading1 }) {
    const [formData, setFormData] = useState(patient ? patient : {
        patient_id: '',
        contact_person_mobile: '',
        contact_person_name: '',
        patient_email: '',
        patient_address: '',
        referredBy: 'IMW',
        // contactCode: '',
    });
    const [errorMsg, setErrors] = useState({});
    const [country, setCountry] = useState([]);
    const [referred, setReferred] = useState([]);

    useEffect(() => {
        if (patient) {
            // Populate form data if patient prop is provided
            const updatedFormData = {
                ...formData,
                contact_person_mobile: patient.contact_person_mobile || '',
                contact_person_name: patient.contact_person_name || '',
                patient_address: patient.patient_address || '',
                patient_email: patient.patient_email || '',
                patient_id: patient.patient_id || '',
                referredBy: patient.referredBy || '',
            };
            setFormData(updatedFormData);
        }
    }, [patient]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
    };

    const fetchedData = async () => {
        try {
            const response = await http.get("/country");
            const { data } = response;
            setCountry(data)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    const fetchedData1 = async () => {
        try {
            const response = await http.get("/referredBy");
            const { data } = response;
            setReferred(data)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    useEffect(() => {
        fetchedData();
        fetchedData1();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();

        let errors = validateAll();
        if (isValid(errors)) {
            // Proceed with form submission
            // putData(`/patientEdit/${index}/${patient.patient_id}`, formData);
            const contact = "contact"
            onHandleSubmit(formData, contact);
        } else {
            console.error("Form submission failed. Please fill in all required fields.");
        }
    };

    // Validation code:-
    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.patient_email = handleEmail(formData); // Required
        errors.patient_address = handleAddress(formData); // Validation only
        errors.contact_person_name = handlePersonName(formData); // Validation only
        errors.contact_person_mobile = handlePersonMobile(formData); // Validation only

        // Filter data by patient_mobile
        const mobileFilteredData = datas.filter(record => record.patient_mobile === formData.patient_mobile);

        // Filter data by patient_email
        const emailFilteredData = datas.filter(record => record.patient_email === formData.patient_email);

        // Determine the filtered data based on availability
        let filteredData;
        if (mobileFilteredData.length > 0 && emailFilteredData.length > 0) {
            // If both mobile and email have matches, use the one with more matches
            filteredData = mobileFilteredData.length >= emailFilteredData.length ? mobileFilteredData : emailFilteredData;
        } else if (mobileFilteredData.length > 0) {
            // If only mobile matches
            filteredData = mobileFilteredData;
        } else {
            // If only email matches
            filteredData = emailFilteredData;
        }

        // Extract unique_ids from filteredData
        const filteredUniqueIds = filteredData.map(record => record.unique_id);

        // Check if data already exists in `datas` excluding `filteredData`
        const otherRecords = datas.filter(record => !filteredUniqueIds.includes(record.unique_id));

        // Check for email duplicates in `otherRecords`
        if (otherRecords.some(record => record.patient_email === formData.patient_email)) {
            errors.patient_email = "Email already exists";
        }
        // Update error state
        setErrors(errors);
        return errors;
    }

    const handleEmail = (formData) => {
        // Regular expression for validating an email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (formData.patient_email) {
            // Check if email is valid based on the regex
            if (!emailRegex.test(formData.patient_email)) {
                return "Not a valid email";
            }

            // Check if email length is less than 20 characters
            if (formData.patient_email.length > 50) {
                return "Email should be less than 50 characters";
            }
        }
        return "";
    };

    const handlePersonName = (formData) => {
        const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
        if (formData.contact_person_name) {
            if (!nameRegex.test(formData.contact_person_name)) {
                return "Each word should start with a capital letter and only letters and numbers are allowed";
            }
            if (formData.contact_person_name.length > 40) {
                return "Name should be less than 40 characters";
            }
        }
        return "";
    };

    const handlePersonMobile = (formData) => {
        // Regular expression to match a valid mobile number with an optional country code
        const mobileRegex = /^\+?[0-9]*$/;

        if (formData.contact_person_mobile) {
            // Check if the mobile number contains only valid characters (numbers and an optional +)
            if (!mobileRegex.test(formData.contact_person_mobile)) {
                return "The mobile number can only contain numbers and an optional + for the country code";
            }

            // Ensure the number starts with + for country code
            if (formData.contact_person_mobile.charAt(0) !== '+') {
                return "The mobile number must start with a country code (e.g., +1, +44)";
            }

            // Check for length restrictions (max 20 characters)
            if (formData.contact_person_mobile.length > 20) {
                return "The mobile number should be less than 20 digits including the country code";
            }
        }

        return "";
    };

    const handleAddress = (formData) => {
        // Allow any input for the address
        return "";
    };    

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "patient_email":
                error = handleEmail({ patient_email: value });
                setErrors({ ...errorMsg, patient_email: error });
                break;
            case "contact_person_name":
                error = handlePersonName({ contact_person_name: value });
                setErrors({ ...errorMsg, contact_person_name: error });
                break;
            case "contact_person_mobile":
                error = handlePersonMobile({ contact_person_mobile: value });
                setErrors({ ...errorMsg, contact_person_mobile: error });
                break;
            case "patient_address":
                error = handleAddress({ patient_address: value });
                setErrors({ ...errorMsg, patient_address: error });
                break;
            default:
                break;
        }
    }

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

    //Referred By....
    const handleReferredBySelect = (selectedOption) => {
        setFormData({ ...formData, referredBy: selectedOption.value });
    };
    const referredByOptions = referred
        .sort((a, b) => a.referred_name.localeCompare(b.referred_name))
        .map(ele => ({
            label: ele.referred_name,
            value: ele.referred_name
        }));

    return (
        <div>
            <h5 className="py-0 d-inline-block">Contact Details</h5>
            <a href="#" data-toggle="collapse" data-target="#c-details" aria-expanded="false" aria-controls="c-details" className="float-right rotate-chevron btn btn-view">
                <i className="fal fa-chevron-down"></i>
            </a>
            <hr />
            <div id="c-details" className="collapse">
                <div className="row">
                    <div className="col-sm-5">
                        <p className="mb-0">
                            <i className="far fa-user-check mr-1"></i> Contact Person Name
                        </p>
                    </div>
                    <div className="col-sm-5">
                        <input
                            className="form-control"
                            name="contact_person_name"
                            value={formData.contact_person_name}
                            onChange={(e) => {
                                const value = e.target.value;
                                // Allow input only if length is less than or equal to 40 characters
                                if (value.length < 40) {
                                    handleChange(e);
                                }
                            }}
                            onBlur={handleFocusValidation} />
                        {errorMsg.contact_person_name && <span className="text-danger">{errorMsg.contact_person_name}</span>}
                    </div>
                </div>
                <hr />
                <div className="row">
                    <div className="col-sm-5">
                        <p className="mb-0">
                            <i className="far fa-phone-volume mr-1"></i> Contact Person Mobile
                        </p>
                    </div>
                    <div className="col-sm-5 mt-2">
                        <div className="input-group mb-3">
                            <input
                                type="text"
                                className="form-control"
                                placeholder=""
                                name="contact_person_mobile"
                                value={formData.contact_person_mobile}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Allow input only if length is less than or equal to 40 characters
                                    if (value.length < 20) {
                                        handleChange(e);
                                    }
                                }}
                                onBlur={handleFocusValidation} />
                        </div>
                        {errorMsg.contact_person_mobile && <span className="text-danger">{errorMsg.contact_person_mobile}</span>}
                    </div>
                </div>
                <hr />
                <div className="row">
                    <div className="col-sm-5">
                        <p className="mb-0">
                            <i className="fad fa-envelope mr-1"></i> Email:
                        </p>
                    </div>
                    <div className="col-sm-5">
                        <input
                            className="form-control"
                            name="patient_email"
                            value={formData.patient_email}
                            onChange={(e) => {
                                const value = e.target.value;
                                // Allow input only if length is less than or equal to 40 characters
                                if (value.length < 50) {
                                    handleChange(e);
                                }
                            }}
                            onBlur={handleFocusValidation} />
                        {errorMsg.patient_email && <span className="text-danger">{errorMsg.patient_email}</span>}
                    </div>
                </div>
                <hr />
                <div className="row">
                    <div className="col-sm-5">
                        <p className="mb-0">
                            <i className="far fa-user-headset mr-1"></i> Referred By:
                        </p>
                    </div>
                    <div className="col-sm-5">
                        <Select
                            styles={customStyles1}
                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                            menuPosition="fixed"
                            options={referredByOptions}
                            value={referredByOptions.find(option => option.value === formData.referredBy)}
                            onChange={handleReferredBySelect}
                            isDisabled={decoded && !["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role)} // Disable based on user role
                        />
                    </div>
                </div>
                <hr />
                <div className="row">
                    <div className="col-sm-5">
                        <p className="mb-0">
                            <i className="icon-Home-B mr-1"></i> Patient Address
                        </p>
                    </div>
                    <div className="col-sm-5">
                        <textarea
                            className="form-control"
                            name="patient_address"
                            value={formData.patient_address}
                            onChange={handleChange}
                            onBlur={handleFocusValidation}
                            rows={4} // You can adjust the number of rows as needed
                            maxLength={300}
                        ></textarea>
                        {errorMsg.patient_address && <span className="text-danger">{errorMsg.patient_address}</span>}
                    </div>
                    <div className="col-sm-5"></div>
                    <div className="col-sm-5">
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
                    <div className="col-sm-12">
                        <button className="btn btn-primary btn-md float-right mt-1 btn-multiple-state" onClick={handleSubmit}>
                            {loading1 ? <span class="spinner-border spinner-border-sm"></span> : 'Update'}
                        </button>
                    </div>
                </div>
                <hr />
            </div>
        </div>
    );
}

export default ContactDetails;
