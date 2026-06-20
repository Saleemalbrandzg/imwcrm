import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import Select from 'react-select';
import { accessActions } from "../../store/access_statusSlice";

function AccessEditCollapse({ data, access_id, accessType }) {
    const [access_name, setName] = useState("");
    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});

    const findIndex = access_id && data.findIndex((ele) => ele.access_id === access_id);

    const access = data[findIndex];

    useEffect(() => {
        if (access) {
            setName(access.access_name);
        }
    }, [access]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(accessActions.updateAccess({ access_id: access.access_id, access_name: obj.access_name }));
                // Collapse the form after successful submission
                document.getElementById("edit-access").classList.remove("show");
            } else if (response.status === 400) {
                swal("Oops", "response.data.message", "error");
            }
        } catch (ex) {
            swal("Oops", "Duplicate Access_Status not allowed", "error");
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/access/${access.access_id}`, { access_name });
        } else {
            setErrors(errors);
        }
    };

    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.access_name = handleName(formData.access_name);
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
    };

    const accessOptions = accessType.map(ele => ({
        label: ele,
        value: ele
    }));

    return (
        <div className="collapse" id="edit-access">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3">Edit Access Status</h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-access" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <div className="separator mb-3"></div>

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Access Status</label>
                                        <Select
                                            options={accessOptions}
                                            value={accessOptions.find(option => option.value === access_name)}
                                            onChange={handleAccessSelect}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.access_name && <span className="text-danger">{errorMsg.access_name}</span>}
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group mt-4">
                                        <button type="submit" className="float-right btn btn-primary btn-md btn-multiple-state">
                                            Update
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
export default AccessEditCollapse;
