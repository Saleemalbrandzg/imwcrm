import React, { useState, useEffect } from 'react';
import { countryActions } from '../../store/countrySlice';
import { useDispatch } from 'react-redux';
import http from "../../services/httpService";
import Select from 'react-select';
import Country from "../json_data/allCountry.json"

function EditCountryCollapse({ data, country_id }) {
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();

    const findIndex = country_id && data.findIndex((ele) => ele.country_id === country_id);
    const country = data[findIndex];

    useEffect(() => {
        if (country) {
            setName(country.country_name);
            setCode(country.country_code);
        }
    }, [country]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(countryActions.updateCountry({ country_id: country.country_id, country_name: obj.name, country_code: obj.code }));
            } else if (response.status === 400) {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                swal("Oops", ex.response.data.message, "error");
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/country/${country.country_id}`, { name, code });
        } else {
            setErrors(errors);
        }
    };

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    };

    const validateAll = () => {
        let errors = {};
        errors.name = handleName(name);
        errors.code = handleCode(code);
        return errors;
    };

    const handleName = (name) => {
        if (!name.trim()) {
            return "Select Country";
        }
        // Additional validation rules can be added here
        return ""; // No error
    }

    const handleCode = (code) => {
        if (!code.trim()) {
            return "Select Code";
        }
        // Additional validation rules can be added here
        return ""; // No error
    }

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "countryName":
                error = handleName(value);
                setErrors({ ...errorMsg, name: error });
                break;
            case "countryCode":
                error = handleCode(value);
                setErrors({ ...errorMsg, code: error });
                break;
            default:
                break;
        }
    };

    const handleCountrySelect = (selectedOption) => {
        setName(selectedOption.value);
        setCode(selectedOption.code);
    };

    const handleCodeSelect = (selectedOption) => {
        setCode(selectedOption.value);
        setName(selectedOption.label);
    };

    const countryOptions = Country.map(country => ({
        label: country.name,
        value: country.name,
        code: `${country.code}`
    }));

    const codeOptions = Country.map(country => ({
        label: `${country.code}`,
        value: country.code,
        name: country.name
    }));

    return (
        <div className="collapse" id="edit-country">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3">Edit Country</h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-country" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <div className="separator mb-3"></div>
                            <div className="row">
                                <div className="col-lg-4 col-12">
                                    <form onSubmit={handleSubmit}>
                                        <div className="form-row">
                                            <div className="col-8 form-group">
                                                <label>Country Name</label>
                                                <Select
                                                    options={countryOptions}
                                                    value={countryOptions.find(option => option.value === name)}
                                                    onChange={handleCountrySelect}
                                                    onBlur={handleFocusValidation}
                                                />
                                                {errorMsg.name && <span className="text-danger">{errorMsg.name}</span>}
                                            </div>
                                            <div className="col-4 form-group">
                                                <label htmlFor="">Country Code</label>
                                                <Select
                                                    options={codeOptions}
                                                    value={codeOptions.find(option => option.value === code)}
                                                    onChange={handleCodeSelect}
                                                    onBlur={handleFocusValidation}
                                                />
                                                {errorMsg.code && <span className="text-danger">{errorMsg.code}</span>}
                                            </div>
                                        </div>
                                        <div className="form-row">
                                            <div className="col-12">
                                                <button className="float-right btn btn-primary btn-sm btn-multiple-state" type="submit" data-toggle="collapse" data-target="#edit-country">
                                                    <div className="spinner d-inline-block">
                                                        <div className="bounce1"></div>
                                                        <div className="bounce2"></div>
                                                        <div className="bounce3"></div>
                                                    </div>
                                                    <span className="icon success" data-toggle="tooltip" data-placement="top" title="" data-original-title="Everything went right!" aria-describedby="tooltip568851">
                                                        <i className="fa fa-check"></i>
                                                    </span>
                                                    <span className="icon fail" data-toggle="tooltip" data-placement="top" title="" data-original-title="Something went wrong!">
                                                        <i className="fa fa-times"></i>
                                                    </span>
                                                    <span className="label">Update</span>
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default EditCountryCollapse;
