import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { ageActions } from "../../store/ageSlice"
import Select from 'react-select';

function AgeEditCollapse({ data, age_id }) {
    const [year, setFrom] = useState("");
    const [month, setMonthFrom] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const findIndex = age_id && data.findIndex((ele) => ele.age_id === age_id);
    const age = data[findIndex];

    useEffect(() => {
        if (age_id && data) {
            const age = data.find((ele) => ele.age_id === age_id);
            if (age) {
                setFrom(age.year);
                setMonthFrom(age.month);
            }
        }
    }, [age_id, data]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(ageActions.updateAge({ age_id: age.age_id, year: obj.year, month: obj.month }));
                // Collapse the form after successful submission
                // document.getElementById("edit-age").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                // swal("Oops", ex.response.data.message, "error");
                setAlert({ visible: true, message: ex.response.data.message, type: "error" });
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/age/${age.age_id}`, { year: year, month: month });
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
        errors.year = handleFrom(year);
        errors.month = handleMonthFrom(month);
        return errors;
    };

    const handleFrom = (year) => {
        if (!year) {
            return "Year is Required";
        }
        return "";
    };

    const handleMonthFrom = (month) => {
        if (!month) {
            return "Month is Required";
        }
        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "year":
                error = handleFrom(value);
                setErrors({ ...errorMsg, year: error });
                break;
            case "month":
                error = handleMonthFrom(value);
                setErrors({ ...errorMsg, month: error });
                break;
            default:
                break;
        }
    };

    const yearsArray = [];
    for (let years = 1; years <= 100; years++) {
        yearsArray.push(years);
    }
    const monthArray = [];
    for (let months = 1; months <= 11; months++) {
        monthArray.push(months);
    }

    const handleYearFromSelect = (selectedOption) => {
        setFrom(selectedOption.value);
    };
    const handleMonthFromSelect = (selectedOption) => {
        setMonthFrom(selectedOption.value);
    };

    const yearFromOptions = yearsArray.map(ele => ({
        label: ele,
        value: ele
    }));
    const monthFromOptions = monthArray.map(ele => ({
        label: ele,
        value: ele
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
    // CSS Ends for Select Dropdown***********************************************

    return (
        <div className="collapse" id="edit-age">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-age" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Year</label>
                                        <Select
                                            styles={customStyles1}
                                            options={yearFromOptions}
                                            value={{ label: year, value: year }} // Ensure value prop matches the structure of options
                                            onChange={handleYearFromSelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.year && <span className="text-danger">{errorMsg.year}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Month</label>
                                        <Select
                                            styles={customStyles1}
                                            options={monthFromOptions}
                                            value={{ label: month, value: month }} // Ensure value prop matches the structure of options
                                            onChange={handleMonthFromSelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.month && <span className="text-danger">{errorMsg.month}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-lg-4">
                                        <button type="submit" className="btn btn-primary btn-md btn-multiple-state">
                                            Update
                                        </button>
                                    </div>
                                    <div className="col-md-12 col-lg-4 form-group">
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
export default AgeEditCollapse;
