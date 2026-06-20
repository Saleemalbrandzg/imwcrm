import React, { useState } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import Select from 'react-select';
import { accountActions } from "../../store/account_statusSlice";

function AccountCollapse({ accountType }) {
    const [account_name, setName] = useState("");
    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();

    const generateNewAccountId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(accountActions.addAccount({ account_id: obj.account_id, account_name: obj.account_name }))
                // Collapse the form after successful submission
                document.getElementById("account").classList.remove("show");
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
        const newAccountId = generateNewAccountId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/account", { account_name: account_name.account_name, account_id: newAccountId })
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
        errors.account_name = handleName(account_name);
        return errors;
    }

    const handleName = (account_name) => {
        if (!account_name) {
            return "Select Account Status";
        }
        return "";
    }

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "account_name":
                error = handleName(value);
                setErrors({ ...errorMsg, account_name: error });
                break;
            default:
                break;
        }
    }

    const handleAccountSelect = (selectedOption) => {
        setName({ account_name: selectedOption.value });
        setErrors({ ...errorMsg, account_name: '' });
    };

    const accountOptions = accountType.map(ele => ({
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
        <div className="collapse" id="account">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#account" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}

                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label htmlFor="">Account Status</label>
                                        <Select
                                            styles={customStyles1}
                                            options={accountOptions}
                                            value={account_name ? accountOptions.find(option => option.value === account_name) : null}
                                            onChange={handleAccountSelect}
                                            onBlur={handleFocusValidation}
                                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                        />
                                        {errorMsg.account_name && <span className="text-danger">{errorMsg.account_name}</span>}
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
export default AccountCollapse;
