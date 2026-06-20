import React, { useState } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { countryActions } from "../../store/countrySlice";
import Select from 'react-select';

function CityCollapse({ country, state }) {
    const [formData, setFormData] = useState({ state_name: '', country_name: '', city_name: '' });
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateNewCityId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(countryActions.addCountry({ city_id: obj.city_id, country_name: obj.country_name, state_name: obj.state_name, city_name: obj.city_name }));
                // Collapse the form after successful submission
                // document.getElementById("states").classList.remove("show");
                setFormData({ state_name: '', country_name: '', city_name: '' });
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
        const newCityId = generateNewCityId();

        let errors = validateAll();
        if (isValid(errors)) {
            try {
                await postData("/city", { city_id: newCityId, state_name: formData.state_name, country_name: formData.country_name, city_name: formData.city_name });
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
        errors.city_name = handleCity(formData.city_name);
        return errors;
    }

    const handleName = (state_name) => {
        if (!state_name) {
            return "Select State";
        }
        return "";
    }

    const handleCountry = (country_name) => {
        if (!country_name) {
            return "Select Country";
        }
        return "";
    }

    const handleCity = (city_name) => {
        if (!city_name) {
            return "City Name is Required";
        }
        // Allow names like "Uttar Pradesh", "UP", "U.P", and names with spaces
        else if (!/^[A-Z][a-z]*(?:\s[A-Z][a-z]*)*(?:\s&\s[A-Z][a-z]*)*$|^[A-Z]{2,}$|^[A-Z](?:\.[A-Z])+(\.[A-Z])?$/.test(city_name)) {
            return "City Name should start with a capital letter and contain only letters and spaces. For example, 'Port Blair'.";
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
            case "city_name":
                error = handleCity(value);
                setErrors({ ...errorMsg, city_name: error });
                break;
            default:
                break;
        }
    }

    const handleCountrySelect = (selectedOption) => {
        setFormData({ ...formData, country_name: selectedOption.value });
        setErrors({ ...errorMsg, country_name: "" });
    };

    const handleStateSelect = (selectedOption) => {
        setFormData({ ...formData, state_name: selectedOption.value });
        setErrors({ ...errorMsg, state_name: "" });
    };

    const countryOptions = country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map(country => ({
            label: country.country_name,
            value: country.country_name
        }));

    // Filter state options based on selected country
    const stateOptions = state
        .filter(s => s.country_name === formData.country_name) // Filter states by country_name
        .sort((a, b) => a.state_name.localeCompare(b.state_name)) // Sort alphabetically by state_name
        .map(s => ({
            label: s.state_name,
            value: s.state_name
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
                                    <div className="col-sm-12 col-lg-3 form-group">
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
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">State Name</label>
                                        <Select
                                            styles={customStyles1}
                                            options={stateOptions}
                                            value={formData.state_name ? stateOptions.find(option => option.value === formData.state_name) : null}
                                            onChange={handleStateSelect}
                                            onBlur={handleFocusValidation}
                                            isDisabled={!formData.country_name}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.state_name && <span className="text-danger">{errorMsg.state_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">City Name</label>
                                        <input
                                            type="text"
                                            name="city_name"
                                            value={formData.city_name}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setFormData({ ...formData, city_name: e.target.value })}  // Update city name in the form data state
                                            onBlur={handleFocusValidation}
                                            disabled={!formData.state_name}
                                        />
                                        {errorMsg.city_name && <span className="text-danger">{errorMsg.city_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-sm btn-multiple-state">
                                            Submit
                                        </button>
                                    </div>
                                    <div className="col-md-12 col-lg-3 form-group">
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
export default CityCollapse;
