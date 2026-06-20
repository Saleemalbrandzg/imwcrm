import React, { useState } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import Select from 'react-select';
import { accessActions } from "../../store/access_statusSlice";

function AccessCollapse({ accessType }) {
    const [access_name, setName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();

    const generateNewAccessId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(accessActions.addAccess({ access_id: obj.access_id, access_name: obj.access_name }))
                // Collapse the form after successful submission
                document.getElementById("access").classList.remove("show");
                setName('');
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newAccessId = generateNewAccessId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/access", { access_name: access_name.access_name, access_id: newAccessId })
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
        errors.access_name = handleName(access_name);
        return errors;
    }

    const handleName = (access_name) => {
        if (!access_name) {
            return "Select Access Status";
        }
        return "";
    }

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "access_name":
                error = handleName(value);
                setErrors({ ...errorMsg, access_name: error });
                break;
            default:
                break;
        }
    }

    const handleAccessSelect = (selectedOption) => {
        setName({ access_name: selectedOption.value });
        setErrors({ ...errorMsg, access_name: '' });
    };

    const accessOptions = accessType.map(ele => ({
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
    // CSS Ends for Select Dropdown**********************************************
    return (
        <div className="collapse" id="access">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#access" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Access Status</label>
                                        <Select
                                            styles={customStyles1}
                                            options={accessOptions}
                                            value={access_name ? accessOptions.find(option => option.value === access_name) : null}
                                            onChange={handleAccessSelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.access_name && <span className="text-danger">{errorMsg.access_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-4">
                                        <button type="submit" className="btn btn-primary btn-sm btn-multiple-state">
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
export default AccessCollapse;
