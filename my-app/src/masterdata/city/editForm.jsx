import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { countryActions } from "../../store/countrySlice";
import http from "../../services/httpService";
import Select from 'react-select';

function CityEditCollapse({ data, city_id, country, state }) {
    const [country_name, setCountryName] = useState("");
    const [state_name, setStateName] = useState("");
    const [city_name, setCityName] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [filteredStates, setFilteredStates] = useState([]);

    const findIndex = city_id && data.findIndex((ele) => ele.city_id === city_id);

    const city = data[findIndex];

    useEffect(() => {
        if (city) {
            setCountryName(city.country_name);
            setStateName(city.state_name);
            setCityName(city.city_name);
        }
    }, [city]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });

                dispatch(countryActions.updateCity({
                    city_id: city_id, // Assuming have city_id
                    country_name: country_name,
                    state_name: state_name,
                    city_name: city_name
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
            putData(`/city/${city.city_id}`, { country_name, state_name, city_name });
        } else {
            setErrors(errors);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "city_name") {
            setCityName(value);
            setErrors({ ...errorMsg, city_name: "" });
        }
    };

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.state_name = handleName(state_name);
        errors.country_name = handleCountry(country_name);
        errors.city_name = handleCity(city_name);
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
        setFormData({ country_name: selectedOption.value });
        setErrors({ ...errorMsg, country_name: "" });
    };

    const countryOptions = country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map(country => ({
            label: country.country_name,
            value: country.country_name
        }));

    const handleStateSelect = (selectedOption) => {
        setFormData({ state_name: selectedOption.value });
    };

    const stateOptions = state.map(state => ({
        label: state.state_name,
        value: state.state_name
    }));
    return (
        <div className="collapse" id="edit-city">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-city" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">Country Name</label>
                                        <Select
                                            options={countryOptions}
                                            value={countryOptions.find(option => option.value === country_name)}
                                            onChange={handleCountrySelect}
                                            onBlur={handleFocusValidation}
                                            isDisabled={true}
                                        />
                                        {errorMsg.country_name && <span className="text-danger">{errorMsg.country_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">State Name</label>
                                        <Select
                                            options={stateOptions}
                                            value={stateOptions.find(option => option.value === state_name)}
                                            onChange={handleStateSelect}
                                            onBlur={handleFocusValidation}
                                            isDisabled={true}
                                        />
                                        {errorMsg.state_name && <span className="text-danger">{errorMsg.state_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group">
                                        <label htmlFor="">City Name</label>
                                        <input type="text" name="city_name" value={city_name} className="form-control" placeholder="" onChange={handleChange} onBlur={handleFocusValidation} disabled={!state_name} />
                                        {errorMsg.city_name && <span className="text-danger">{errorMsg.city_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-3 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state float-right" data-toggle="collapse" data-target="#edit-city">
                                            Update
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
export default CityEditCollapse;

