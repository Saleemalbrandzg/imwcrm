import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { countryActions } from "../../store/countrySlice";
import http from "../../services/httpService";
import Select from 'react-select';

// State Edit Collapse component
function StateEditCollapse({ data, state_id, country }) {
    const [country_name, setCountryName] = useState("");
    const [state_name, setStateName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = state_id && data.findIndex((ele) => ele.state_id === state_id);
    const state = data[findIndex];

    useEffect(() => {
        if (state) {
            setCountryName(state.country_name);
            setStateName(state.state_name);
        }
    }, [state]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(countryActions.updateCountry({ state_id: state.state_id, country_name: obj.country_name, state_name: obj.state_name }));
                // document.getElementById("edit-state").classList.remove("show");
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", "Duplicate State not allowed", "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/state/${state.state_id}`, { country_name, state_name });
        } else {
            setErrors(errors);
        }
    };

    const isValid = (error) => {
        return Object.keys(error).every(key => !error[key]);
    };

    const validateAll = () => {
        let errors = {};
        errors.state_name = handleName(state_name);
        errors.country_name = handleCountry(country_name);
        return errors;
    };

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
    };

    const handleFocusValidation = (e, field) => {
        let error = "";
        switch (field) {
            case "state_name":
                error = handleName(state_name);
                setErrors(prevErrors => ({ ...prevErrors, state_name: error }));
                break;
            case "country_name":
                error = handleCountry(country_name);
                setErrors(prevErrors => ({ ...prevErrors, country_name: error }));
                break;
            default:
                break;
        }
    };

    const handleCountrySelect = (selectedOption) => {
        setCountryName(selectedOption.value);
        handleFocusValidation(null, "country_name");
    };

    const countryOptions = country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map(country => ({
            label: country.country_name,
            value: country.country_name
        }));

    return (
        <div className="collapse" id="edit-state">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <button type="button" className="close" aria-label="Close" data-target="#edit-state" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Country Name</label>
                                        <Select
                                            options={countryOptions}
                                            value={countryOptions.find(option => option.value === country_name)}
                                            onChange={handleCountrySelect}
                                            onBlur={() => handleFocusValidation(null, "country_name")}
                                            isDisabled={true}
                                        />
                                        {errorMsg.country_name && <span className="text-danger">{errorMsg.country_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">State Name</label>
                                        <input
                                            type="text"
                                            name="state_name"
                                            className="form-control"
                                            placeholder=""
                                            value={state_name}
                                            onChange={(e) => setStateName(e.target.value)}
                                            onBlur={() => handleFocusValidation(null, "state_name")}
                                            maxLength={50}
                                        />
                                        {errorMsg.state_name && <span className="text-danger">{errorMsg.state_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state">
                                            Update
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

export default StateEditCollapse;
