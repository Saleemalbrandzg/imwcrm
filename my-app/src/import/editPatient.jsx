import React, { useEffect, useState } from 'react';
import Select from 'react-select';
import http from "../services/httpService";
import { particularFileDataSliceActions } from "../store/particularFileDataSlice";
import { useDispatch } from "react-redux";

const EditPatient = ({ unique_id, datas, decoded, setIsDataUpdated, yearDropdown, monthDropdown }) => {
    const [userForm, setUserForm] = useState({
        patient_id: '',
        patient_name: '',
        patient_department: '',
        patient_gender: '',
        patient_age: '',
        patient_month: '',
        contact_person_name: '',
        contact_person_mobile: '',
        patient_country: '',
        patient_mobile: '',
        patient_email: '',
        assign_to: '',
        patient_weight: '',
        patient_height: '',
        relation: '',
        referredBy: ''
    });
    const dispatch = useDispatch();

    const [gender, setGender] = useState([]);
    const [country, setCountry] = useState([]);
    const [department, setDepartment] = useState([]);
    const [assign, setAssign] = useState([]);
    const [relation, setRelation] = useState([]);
    const [errorMsg, setErrors] = useState({});
    const [referred, setReferred] = useState([]);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    // age, month Select...
    const handleYearSelect = (selectedOption) => {
        setUserForm({ ...userForm, patient_age: selectedOption.value });
    };
    const handleMonthSelect = (selectedOption) => {
        setUserForm({ ...userForm, patient_month: selectedOption.value });
    };
    const yearOptions = yearDropdown.map(ele => ({
        label: ele,
        value: ele
    }));
    const monthOptions = monthDropdown.map(ele => ({
        label: ele,
        value: ele
    }));

    const fetchData = async (url, setState) => {
        try {
            const response = await http.get(url);
            const { data } = response;
            setState(data);
        } catch (error) {
            console.error(`Error fetching data from ${url}:`, error);
        }
    };
    const fetchedData = async () => {
        try {
            if (unique_id) {
                const response = await http.get('patient_list');
                const { data } = response;
                const element = data.patientlist.find(
                    (element) => element.unique_id === unique_id
                );
                if (element) {
                    setUserForm({ ...element });
                }
            }
        } catch (error) {
            console.error("Error fetching patient data:", error);
        }
    };
    useEffect(() => {
        fetchedData();
        fetchData("/gender", setGender);
        fetchData("/referredBy", setReferred);
        fetchData("/country", setCountry);
        fetchData("/department", setDepartment);
        fetchData("/userData", setAssign);
        fetchData("/relation", setRelation);
    }, [unique_id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserForm({ ...userForm, [name]: value });
        handleFocusValidation(e);
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                // Close the modal after a successful submission**************************
                // $('#editPatient').modal('hide');
                return true;
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
                return false;
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
            return false;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userForm1 = { ...userForm };
        let errors = validateAll();
        if (isValid(errors)) {
            // This condition should always run for both cases
            await putData(`/patientEditById/${unique_id}`, userForm1);
            setIsDataUpdated(true);
        } else {
            setErrors(errors);
        }
    };

    // Validation code...
    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};

        // Validation logic for other fields
        errors.patient_name = handleName(userForm);
        errors.patient_mobile = handleMobile(userForm);
        errors.contact_person_name = handlePersonName(userForm);
        errors.contact_person_mobile = handlePersonMobile(userForm);
        errors.patient_email = handleEmail(userForm);

        // Filter data by patient_mobile
        const mobileFilteredData = datas.filter(record => record.patient_mobile === userForm.patient_mobile);

        // Filter data by patient_email
        const emailFilteredData = datas.filter(record => record.patient_email === userForm.patient_email);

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

        // Check for existing data in otherRecords excluding filteredUniqueIds
        const otherRecords = datas.filter(record => !filteredUniqueIds.includes(record.unique_id));

        // Check for mobile number duplicates in otherRecords
        if (otherRecords.some(record => record.patient_mobile === userForm.patient_mobile)) {
            errors.patient_mobile = "Mobile Number already exists";
        }

        // Check for email duplicates in otherRecords
        if (otherRecords.some(record => record.patient_email === userForm.patient_email)) {
            errors.patient_email = "Email already exists";
        }

        // // Check if department already exists in the filtered results
        // if (filteredData.some(record => record.patient_department === userForm.patient_department && record.unique_id !== userForm.unique_id)) {
        //     errors.patient_department = "Department already exists";
        // }

        // Check if relation already exists in the filtered results
        if (filteredData.some(record => record.relation === userForm.relation && record.patient_department === userForm.patient_department && record.unique_id !== userForm.unique_id)) {
            errors.relation = "Relation already exists";
        }

        return errors;
    };

    const handleName = (userForm) => {
        const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
        if (userForm.patient_name) {
            if (!nameRegex.test(userForm.patient_name)) {
                return "Each word should start with a capital letter and only letters and numbers are allowed";
            }
            if (userForm.patient_name.length > 40) {
                return "Name should be less than 40 characters";
            }
        }
        return "";
    };

    const handleMobile = (userForm) => {
        // Regular expression to match a valid mobile number with an optional country code
        const mobileRegex = /^\+?[0-9]*$/;

        if (userForm.patient_mobile) {
            // Check if the mobile number contains only valid characters (numbers and an optional +)
            if (!mobileRegex.test(userForm.patient_mobile)) {
                return "The mobile number can only contain numbers and an optional + for the country code";
            }

            // Ensure the number starts with + for country code
            if (userForm.patient_mobile.charAt(0) !== '+') {
                return "The mobile number must start with a country code (e.g., +1, +44)";
            }

            // Check for length restrictions (max 20 characters)
            if (userForm.patient_mobile.length > 20) {
                return "The mobile number should be less than 20 digits including the country code";
            }
        }

        return "";
    };

    const handleEmail = (userForm) => {
        // Regular expression for validating an email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (userForm.patient_email) {
            // Check if email is valid based on the regex
            if (!emailRegex.test(userForm.patient_email)) {
                return "Not a valid email";
            }

            // Check if email length is less than 20 characters
            if (userForm.patient_email.length > 50) {
                return "Email should be less than 50 characters";
            }
        }
        return "";
    };
    const handlePersonName = (userForm) => {
        const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
        if (userForm.contact_person_name) {
            if (!nameRegex.test(userForm.contact_person_name)) {
                return "Each word should start with a capital letter and only letters and numbers are allowed";
            }
            if (userForm.contact_person_name.length > 40) {
                return "Name should be less than 40 characters";
            }
        }
        return "";
    };
    const handlePersonMobile = (userForm) => {
        // Regular expression to match a valid mobile number with an optional country code
        const mobileRegex = /^\+?[0-9]*$/;

        if (userForm.contact_person_mobile) {
            // Check if the mobile number contains only valid characters (numbers and an optional +)
            if (!mobileRegex.test(userForm.contact_person_mobile)) {
                return "The mobile number can only contain numbers and an optional + for the country code";
            }

            // Ensure the number starts with + for country code
            if (userForm.contact_person_mobile.charAt(0) !== '+') {
                return "The mobile number must start with a country code (e.g., +1, +44)";
            }

            // Check for length restrictions (max 20 characters)
            if (userForm.contact_person_mobile.length > 20) {
                return "The mobile number should be less than 20 digits including the country code";
            }
        }

        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "patient_name":
                error = value ? handleName({ patient_name: value }) : "";
                setErrors({ ...errorMsg, patient_name: error });
                break;
            case "patient_mobile":
                error = value ? handleMobile({ patient_mobile: value }) : "";
                setErrors({ ...errorMsg, patient_mobile: error });
                break;
            case "patient_mobile":
                error = value ? handleEmail({ patient_email: value }) : "";
                setErrors({ ...errorMsg, patient_email: error });
                break;
            case "contact_person_name":
                error = value ? handlePersonName({ contact_person_name: value }) : "";
                setErrors({ ...errorMsg, contact_person_name: error });
                break;
            case "contact_person_mobile":
                error = value ? handlePersonMobile({ contact_person_mobile: value }) : "";
                setErrors({ ...errorMsg, contact_person_mobile: error });
                break;
            default:
                break;
        }
    }

    // Gender Select...
    const handleGenderSelect = (selectedOption) => {
        setUserForm({ ...userForm, patient_gender: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_gender": "", // Clear error on change
        }));
    };
    const genderOptions = gender.map(ele => ({
        label: ele.gender_name,
        value: ele.gender_name
    }));

    //Referred By....
    const handleReferredBySelect = (selectedOption) => {
        setUserForm({ ...userForm, referredBy: selectedOption.value });
    };
    const referredByOptions = referred.map(ele => ({
        label: ele.referred_name,
        value: ele.referred_name
    }));

    // Country_name Select...
    const handleCountrySelect = (selectedOption) => {
        setUserForm({ ...userForm, patient_country: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_country": "", // Clear error on change
        }));
    };
    const countryOptions = country.map(country => ({
        label: country.country_name,
        value: country.country_name
    }));

    // relation Select...
    const handleRelationSelect = (selectedOption) => {
        setUserForm({ ...userForm, relation: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "relation": "", // Clear error on change
        }));
    };
    const relationOptions = relation.map(ele => ({
        label: ele.relation_name,
        value: ele.relation_name
    }));

    // Department Select...
    const handleDepartmentSelect = (selectedOption) => {
        setUserForm({ ...userForm, patient_department: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_department": "", // Clear error on change
        }));
    };
    const departmentOptions = department.map(ele => ({
        label: ele.department_name,
        value: ele.department_name
    }));

    // Assign_to Select...
    const handleAssignSelect = (selectedOption) => {
        setUserForm({ ...userForm, assign_to: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "assign_to": "", // Clear error on change
        }));
    };
    // Check if assign and assign.userData are defined before filtering
    const assignOptions = assign && assign.userData
        ? assign.userData
            .filter((ele) => ele.user_role === 'Medical Assistant')
            .map((ele) => ({
                label: ele.user_name,
                value: ele.user_name
            }))
        : [];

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

    return (
        <div className="modal" id="editPatient" role="dialog">
            <div className="modal-dialog" role="document">
                <div className="modal-content">
                    <div className="modal-body card">
                        <form onSubmit={handleSubmit}>
                            <div className="form-row">
                                <div className="col-10">
                                    <h4 className="d-inline-block mb-3">Edit Patient</h4>
                                </div>
                                <div className="col-2">
                                    <button type="button" className="close" aria-label="Close" data-target="#editPatient" data-toggle="modal" aria-expanded="true">
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                </div>
                            </div>
                            <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="Separator" />
                            <div className="form-row">
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-id-card mr-1"></i> PRN: </span>
                                    <input type="text" className="form-control" name="patient_id" value={userForm.patient_id} onChange={handleChange} readOnly />
                                </div>
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-id-card mr-1"></i> Patient Name </span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="patient_name"
                                        value={userForm.patient_name}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Allow input only if length is less than or equal to 40 characters
                                            if (value.length < 40) {
                                                handleChange(e);
                                            }
                                        }}
                                        onBlur={handleFocusValidation}
                                    />
                                    {errorMsg.patient_name && <div className="text-danger">{errorMsg.patient_name}</div>}
                                </div>
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-id-card mr-1"></i> Patient Mobile </span>
                                    <input type="text"
                                        className="form-control"
                                        placeholder=""
                                        name="patient_mobile"
                                        value={userForm.patient_mobile}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Allow input only if length is less than or equal to 40 characters
                                            if (value.length < 20) {
                                                handleChange(e);
                                            }
                                        }}
                                        onBlur={handleFocusValidation} />
                                    {errorMsg.patient_mobile && <div className="text-danger">{errorMsg.patient_mobile}</div>}
                                </div>
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="icon-Gender-B mr-1"></i> Relation </span>
                                    <Select
                                        options={relationOptions}
                                        value={relationOptions.find(option => option.value === userForm.relation)}
                                        onChange={handleRelationSelect}
                                        onBlur={handleFocusValidation}
                                    />
                                    {errorMsg.relation && <div className="text-danger">{errorMsg.relation}</div>}
                                </div>
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-id-card mr-1"></i> Patient Email </span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="patient_email"
                                        value={userForm.patient_email}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Allow input only if length is less than or equal to 40 characters
                                            if (value.length < 50) {
                                                handleChange(e);
                                            }
                                        }}
                                        onBlur={handleFocusValidation} />
                                    {errorMsg.patient_email && <div className="text-danger">{errorMsg.patient_email}</div>}
                                </div>
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="far fa-user-headset mr-1"></i> Height </span>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="patient_height"
                                            value={userForm.patient_height}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                // Allow only non-negative numbers and restrict to a maximum of 6 digits
                                                if (value === '' || (/^[0-9]*\.?[0-9]*$/.test(value) && value.length <= 3)) {
                                                    handleChange(e);
                                                }
                                            }}
                                            onBlur={handleFocusValidation}
                                        />
                                        <div className="input-group-append">
                                            <span className="input-group-text">cm</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="far fa-user-headset mr-1"></i> Weight </span>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="patient_weight"
                                            value={userForm.patient_weight}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                // Allow only non-negative numbers and restrict to a maximum of 6 digits
                                                if (value === '' || (/^[0-9]*\.?[0-9]*$/.test(value) && value.length <= 3)) {
                                                    handleChange(e);
                                                }
                                            }}
                                            onBlur={handleFocusValidation}
                                        />
                                        <div className="input-group-append">
                                            <span className="input-group-text">kg</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-group col-12 has-float-label">
                                    <span><i className="icon-Gender-B mr-1"></i> Gender </span>
                                    <Select
                                        options={genderOptions}
                                        value={genderOptions.find(option => option.value === userForm.patient_gender)}
                                        onChange={handleGenderSelect}
                                    />
                                    {/* {errorMsg.patient_gender && <div className="text-danger">{errorMsg.patient_gender}</div>} */}
                                </div>
                                {/* Age */}
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="icon-Age-B mr-1"></i> Age </span>
                                    <div className="input-group">
                                        <Select
                                            options={yearOptions}
                                            value={yearOptions.find(option => option.value === userForm.patient_age)}
                                            onChange={handleYearSelect}
                                        />
                                    </div>
                                </div>
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="icon-Age-B mr-1"></i> Month </span>
                                    <div className="input-group">
                                        <Select
                                            options={monthOptions}
                                            value={monthOptions.find(option => option.value === userForm.patient_month)}
                                            onChange={handleMonthSelect}
                                        />
                                    </div>
                                </div>

                                {/* Country */}
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-globe-americas mr-1"></i> Country </span>
                                    <Select
                                        options={countryOptions}
                                        value={countryOptions.find(option => option.value === userForm.patient_country)}
                                        onChange={handleCountrySelect}
                                    />
                                    {/* {errorMsg.patient_country && <div className="text-danger">{errorMsg.patient_country}</div>} */}
                                </div>
                                {/* Department */}
                                <div className="form-group col-12 has-float-label">
                                    <span><i className="far fa-hospital-symbol mr-1"></i> Department </span>
                                    <Select
                                        options={departmentOptions}
                                        value={departmentOptions.find(option => option.value === userForm.patient_department)}
                                        onChange={handleDepartmentSelect}
                                        onBlur={handleFocusValidation}
                                    />
                                    {/* {errorMsg.patient_department && <div className="text-danger">{errorMsg.patient_department}</div>} */}
                                </div>
                                {/* Contact Person */}
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="far fa-id-card mr-1"></i> Contact Person Name</span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="contact_person_name"
                                        value={userForm.contact_person_name}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Allow input only if length is less than or equal to 40 characters
                                            if (value.length < 40) {
                                                handleChange(e);
                                            }
                                        }}
                                        onBlur={handleFocusValidation} />
                                    {errorMsg.contact_person_name && <div className="text-danger">{errorMsg.contact_person_name}</div>}
                                </div>
                                <div className="form-group col-6 has-float-label">
                                    <span><i className="far fa-phone-volume mr-1"></i> Contact Person Mobile</span>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="contact_person_mobile"
                                        value={userForm.contact_person_mobile}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            // Allow input only if length is less than or equal to 40 characters
                                            if (value.length < 20) {
                                                handleChange(e);
                                            }
                                        }}
                                        onBlur={handleFocusValidation} />
                                    {errorMsg.contact_person_mobile && <div className="text-danger">{errorMsg.contact_person_mobile}</div>}
                                </div>

                                <div className="form-group col-12 has-float-label">
                                    <span><i className="icon-Gender-B mr-1"></i> Referred By </span>
                                    <Select
                                        options={referredByOptions}
                                        value={referredByOptions.find(option => option.value === userForm.referredBy)}
                                        onChange={handleReferredBySelect}
                                        isDisabled={decoded && !["Super Admin", "Admin", "Data Manager"].includes(decoded.user_role)} // Disable based on user role
                                    />
                                </div>
                                <div className="col-12 form-group">
                                    {alert.visible && (
                                        <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show`} role="alert">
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
                            <div className="modal-footer">
                                <button type="submit" className="btn btn-primary">Update</button>
                                <button type="button" className="btn btn-outline-danger" data-dismiss="modal">Close</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default EditPatient;

