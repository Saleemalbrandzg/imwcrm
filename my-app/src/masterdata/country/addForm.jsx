import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { countryActions } from "../../store/countrySlice";
import { useDispatch } from "react-redux";
import Select from 'react-select';
import Country from "../json_data/allCountry.json";
import swal from 'sweetalert';

function CountryCollapse({ data }) {
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [shortName, setShortName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
    const dispatch = useDispatch();
    const [countryFlag, setCountryFlag] = useState(null);
    const [countryFlags, setCountryFlags] = useState({});

    const generateNewCountryId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    // const preloadCountryFlags = async () => {
    //     const flags = {};
    //     for (const country of Country) {
    //         try {
    //             const { default: flag } = await import(`../../assets/flags/4x3/${country.short_name}.svg`);
    //             flags[country.name] = flag;
    //         } catch (error) {
    //             console.error("Error loading SVG:", error);
    //         }
    //     }
    //     setCountryFlags(flags);
    // };

    // useEffect(() => {
    //     preloadCountryFlags();
    // }, []);

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj);
            if (response.status === 200) {
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(countryActions.addCountry({ country_id: obj.newCountryId, country_name: obj.name, country_code: obj.code }));
                // document.getElementById("country").classList.remove("show");

                // Clear select fields and other form data
                setName("");
                setCode("");
                setShortName("");
                setCountryFlag(null);
            } else {
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newCountryId = generateNewCountryId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/country", { name, code, newCountryId });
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
        errors.name = handleName(name);
        return errors;
    };

    const handleName = (name) => {
        if (!name.trim()) {
            return "Select Country";
        }
        return ""; // No error
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "name":
                error = handleName(value);
                setErrors({ ...errorMsg, name: error });
                break;
            default:
                break;
        }
    };

    const handleCountrySelect = async (selectedOption) => {
        const selectedCountry = Country.find(country => country.name === selectedOption.value);
        setName(selectedOption.value);
        setCode(selectedCountry.code);
        setShortName(selectedCountry.short_name);
        setErrors({ ...errorMsg, name: "" });
    };

    const customOption = (data) => (
        <div className="custom-option">
            {countryFlags[data.name] && (
                <img src={countryFlags[data.name]} alt={data.name} className="country-flags" />
            )}
            <span>{data.name}</span>
        </div>
    );

    const countryOptions = Country.map(country => ({
        label: customOption(country),
        value: country.name
    }));

    useEffect(() => {
        const fetchCountryFlag = async () => {
            try {
                const { default: flag } = await import(`../../assets/flags/4x3/${shortName}.svg`);
                setCountryFlag(flag);
            } catch (error) {
                console.error("Error loading SVG:", error);
            }
        };

        if (shortName) {
            fetchCountryFlag();
        }
    }, [shortName]);

    // CSS for Select Dropdown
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
        <div className="collapse" id="country">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#country" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Country Name</label>
                                        <Select
                                            styles={customStyles1}
                                            options={countryOptions}
                                            value={name ? countryOptions.find(option => option.value === name) : null}
                                            onChange={handleCountrySelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                        />
                                        {errorMsg.name && <span className="text-danger">{errorMsg.name}</span>}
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
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button className="btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
                                        </button>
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

export default CountryCollapse;
