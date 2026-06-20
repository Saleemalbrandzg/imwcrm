import React, { useState } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { countryActions } from "../../store/countrySlice";
import Select from 'react-select';

// State Collapse component
function StateCollapse({ country, data }) {
    // State for form fields
    const [formData, setFormData] = useState({ state_name: '', country_name: '' });
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateNewCountryId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(countryActions.addCountry({ state_id: obj.state_id, country_name: obj.country_name, state_name: obj.state_name }))
                // Collapse the form after successful submission
                // document.getElementById("states").classList.remove("show");

                setFormData({
                    state_name: "",
                    country_name: ""
                })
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
        const newStateId = generateNewCountryId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/state", { state_name: formData.state_name, country_name: formData.country_name, state_id: newStateId })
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
    }

    const validateAll = () => {
        let errors = {};
        errors.state_name = handleName(formData.state_name);
        errors.country_name = handleCountry(formData.country_name);
        return errors;
    }

    const handleName = (state_name) => {
        if (!state_name) {
            return "State Name is Required";
        }
        // Check if state name exceeds 40 characters
        if (state_name.length > 50) {
            return "State Name should be less than 50 characters";
        }
        // Allow names like "Uttar Pradesh", "UP", "U.P", and names with spaces
        else if (!/^[A-Z][a-z]*(?:\s[A-Z][a-z]*)*(?:\s&\s[A-Z][a-z]*)*$|^[A-Z]{2,}$|^[A-Z](?:\.[A-Z])+(\.[A-Z])?$/.test(state_name)) {
            return "State Name should start with a capital letter and contain only letters and spaces (e.g., 'Uttar Pradesh'), or be in the format of 'UP' or 'U.P'.";
        }
        return "";
    };

    const handleCountry = (country_name) => {
        if (!country_name) {
            return "Select Country";
        }
        return "";
    }

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "state_name":
                error = handleName(value);
                setErrors({ ...errorMsg, state_name: error });
                break;
            case "country_name":
                error = handleCountry(value);
                setErrors({ ...errorMsg, country_name: error });
                break;
            default:
                break;
        }
    }

    // Function to handle changes in input fields
    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleCountrySelect = (selectedOption) => {
        setFormData({ ...formData, country_name: selectedOption.value });
        setErrors({ ...errorMsg, country_name: '' });
    };

    const countryOptions = country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map(country => ({
            label: country.country_name,
            value: country.country_name
        }));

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
        <div className="collapse" id="states">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#states" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Country Name</label>
                                        <Select
                                            styles={customStyles1}
                                            options={countryOptions}
                                            value={formData.country_name ? countryOptions.find(option => option.value === formData.country_name) : null}
                                            onChange={handleCountrySelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.country_name && <span className="text-danger">{errorMsg.country_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">State Name</label>
                                        <input type="text" name="state_name" value={formData.state_name} className="form-control" placeholder="" onChange={handleChange} onBlur={handleFocusValidation} maxLength={50} />
                                        {errorMsg.state_name && <span className="text-danger">{errorMsg.state_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-sm btn-multiple-state">
                                            Submit
                                        </button>
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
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
export default StateCollapse;
