import React, { useEffect, useState, useMemo } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { embassyActions } from '../../store/nearByIndianEmbassySlice';
import Select from 'react-select';

function EmbassyCollapse({ data, countries }) {
    const [country, setName] = useState(null);
    const [embassy, setEmbassy] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const countryOptions = useMemo(() =>
        countries
            .sort((a, b) => a.country_name.localeCompare(b.country_name))
            .map(ele => ({
                label: ele.country_name,
                value: ele.country_name,
            })),
        [countries]
    );
    const handleCountrySelect = (selectedOption) => {
        setName(selectedOption.value);
    };

    const generateId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(embassyActions.addEmbassy({ id: obj.id, country: obj.country, embassy: obj.embassy }));
                setName(null);
                setEmbassy('');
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
        const id = generateId();

        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/embassy", { country, embassy, id });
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
        errors.country = handleName(country);
        errors.embassy = handleEmbassy(embassy);
        return errors;
    };
    const handleName = (currency_name) => {
        // Check if the department name is empty
        if (!country.trim()) {
            return "Country is Required";
        }
        return "";
    };
    const handleEmbassy = (embassy) => {
        if (!embassy.trim()) {
            return "Embassy is Required";
        }
        if (embassy.length > 50) {
            return "Embassy should be less than 50 characters";
        }
        const sqlInjectionPattern = /['";\\<>]/; // Add any other special characters you want to disallow
        if (sqlInjectionPattern.test(embassy)) {
            return "Embassy contains invalid characters.";
        }
        const namePattern = /^[A-Za-z0-9\s&(),-]*[A-Z][A-Za-z0-9\s&(),-]*$/;
        if (!namePattern.test(embassy)) {
            return "Embassy should start with a capital letter and contain only letters, numbers, spaces, or certain special characters.";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "country":
                error = handleName(value);
                setErrors({ ...errorMsg, country: error });
                break;
            case "embassy":
                error = handleEmbassy(value);
                setErrors({ ...errorMsg, embassy: error });
                break;
            default:
                break;
        }
    };

    // CSS for Select Dropdown
    const customStyles = {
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
        <div className="collapse" id="currency">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#currency" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Country</label>
                                        <Select
                                            styles={customStyles}
                                            options={countryOptions}
                                            value={country ? countryOptions.find(option => option.value === country) : null}
                                            onChange={handleCountrySelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                        />
                                        {errorMsg.country && <span className="text-danger">{errorMsg.country}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Embassy</label>
                                        <input
                                            type="text"
                                            name="embassy"
                                            value={embassy}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => {
                                                setEmbassy(e.target.value);
                                                setErrors({ ...errorMsg, embassy: '' });
                                            }}
                                            onBlur={handleFocusValidation}
                                            maxLength={50}
                                            disabled={!country}
                                        />
                                        {errorMsg.embassy && <span className="text-danger">{errorMsg.embassy}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
                                        </button>
                                    </div>

                                    <div className="col-sm-12 col-lg-8 form-group">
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
export default EmbassyCollapse;
