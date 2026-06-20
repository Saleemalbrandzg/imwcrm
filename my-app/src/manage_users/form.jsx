import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import http from "../services/httpService";
import { useDispatch } from 'react-redux';
import Select from 'react-select';

function UsersForm({ decoded }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state    
    const [job, setJob] = useState([]);
    const [role, setRole] = useState([]);
    const [accountStatus, setAccount] = useState([]);
    const [accessStatus, setAccess] = useState([]);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [userForm, setUserForm] = useState({
        user_id: "",
        user_name: "",
        user_email: "",
        user_mobile: "",
        user_address: "",
        user_photo: "",
        user_jobtitle: "",
        user_company: "",
        user_role: "",
        attendant: "",
        user_account: "INACTIVE",
        user_access: "ENABLED",
        generatedBy: ''
    });

    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();
    const [userPreview, setUserPreview] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateId = useCallback(() => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    }, []);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setUserForm((prevForm) => ({ ...prevForm, [name]: value }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
        handleFocusValidation(e);
    }, []);

    const resetForm = useCallback(() => {
        setUserForm({
            user_id: "",
            user_name: "",
            user_email: "",
            user_mobile: "",
            user_address: "",
            attendant: "",
            user_photo: null,
            user_jobtitle: null,
            user_company: "",
            user_role: null,
            user_account: "INACTIVE",
            user_access: "ENABLED",
            generatedBy: ''
        });
        setUserPreview("");
    }, []);

    const fetchData = useCallback(async () => {
        try {
            const [jobResponse, roleResponse, accountResponse, accessResponse, usersResponse] = await Promise.all([
                http.get("/job"),
                http.get("/role"),
                http.get("/account"),
                http.get("/access"),
                http.get("/userData")
            ]);
            
            setJob(jobResponse.data);
            setRole(roleResponse.data);
            setAccount(accountResponse.data);
            setAccess(accessResponse.data);
            setUsers(usersResponse.data.userData);

            if (id !== undefined) {
                const user = usersResponse.data.userData.find((ele) => ele.user_id === id);
                if (user) {
                    setUserForm(user);
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const postData = useCallback(async (url, values) => {
        try {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                formData.append(key, value);
            });
    
            const response = await http.post(url, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
    
            if (response.status === 200) {
                setAlert({ visible: true, message: response.data.message, type: "success" });
                resetForm();
            } else if (response.status === 400) {
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            const errorMessage = ex.response?.status === 400 ? ex.response.data.message : "An unexpected error occurred";
            setAlert({ visible: true, message: errorMessage, type: "error" });
        } finally {
            setLoading(false);
        }
    }, []);
    
    const putData = useCallback(async (url, values) => {
        try {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                formData.append(key, value instanceof File ? value : String(value));
            });
    
            const response = await http.put(url, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
    
            if (response.status === 200) {
                navigate("/users");
                window.location.reload();
            } else {
                throw new Error(`Unexpected status code: ${response.status}`);
            }
        } catch (error) {
            const errorMessage = error.response?.status === 400 ? error.response.data.message : "An unexpected error occurred";
            setAlert({ visible: true, message: errorMessage, type: "error" });
        } finally {
            setLoading(false);
        }
    }, []);
    
    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        const userForm1 = { ...userForm };
        const errors = validateAll();
    
        if (decoded?.user_role === "Admin" && userForm1.user_role === "Super Admin") {
            setAlert({ visible: true, message: "Admins cannot create or edit a user with the role 'Super Admin'", type: "error" });
            return;
        }
    
        if (isValid(errors)) {
            setLoading(true);
            userForm1.generatedBy = decoded.user_role;
            try {
                id ? await putData(`/userEdit/${id}`, userForm1) : await postData("/userData", { ...userForm1, user_id: generateId() });
            } catch (error) {
                setAlert({ visible: true, message: "An unexpected error occurred", type: "error" });
            }
        } else {
            setErrors(errors);
        }
    }, [decoded, userForm, id, putData, postData]);
    
    // Validation code:-
    const isValid = (error) => {
        let keys = Object.keys(error);
        let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
        return count === 0;
    }

    const validateAll = () => {
        let errors = {};
        errors.user_name = handleName(userForm);
        errors.user_email = handleEmail(userForm);
        errors.user_mobile = handleMobile(userForm);
        errors.user_role = handleRole(userForm);
        errors.user_address = handleAddress(userForm);
        errors.user_company = handleCompany(userForm);
        return errors;
    }

    const handleName = (userForm) => {
        const nameRegex = /^[A-Z][a-zA-Z0-9]*(\s[A-Z][a-zA-Z0-9]*)*$/;

        if (!userForm.user_name) {
            return "Name is required";
        }

        if (!nameRegex.test(userForm.user_name)) {
            return "Each word should start with a capital letter and only letters and numbers are allowed.";
        }

        if (userForm.user_name.length > 40) {
            return "Name should be less than 40 characters";
        }

        return "";
    };

    const handleMobile = (userForm) => {
        // Regular expression to match a valid mobile number with an optional country code
        const mobileRegex = /^\+?[0-9]*$/;

        if (!userForm.user_mobile) return "Mobile number is required";

        // Check if the mobile number contains only valid characters (numbers and an optional +)
        if (!mobileRegex.test(userForm.user_mobile)) {
            return "The mobile number can only contain numbers and an optional + for the country code";
        }

        // Ensure the number starts with + if a country code is provided
        if (userForm.user_mobile.charAt(0) !== '+') {
            return "The mobile number must start with a country code (e.g., +1, +44)";
        }

        // Check for length restrictions (max 20 characters)
        if (userForm.user_mobile.length > 20) {
            return "The mobile number should be less than 20 digits including the country code";
        }

        return "";
    };

    const handleEmail = (userForm) => {
        // Regular expression for validating an email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!userForm.user_email) {
            return "Email is Required";
        }
        // Check if email is valid based on the regex
        if (!emailRegex.test(userForm.user_email)) {
            return "Not a valid email";
        }

        // Check if email length is less than 20 characters
        if (userForm.user_email.length > 50) {
            return "Email should be less than 50 characters";
        }
        return "";
    };

    const handleAddress = (userForm) => {
        // This regex allows letters, numbers, spaces, basic punctuation, and colons, while preventing SQL injection.
        const addressRegex = /^[\w\s\-(),\/.:]+$/; // \w allows letters, digits, and underscores
        if (userForm.user_address) {
            if (!addressRegex.test(userForm.user_address)) return "Invalid address format.";
        }
        return "";
    };

    const handleRole = (userForm) => !userForm.user_role ? "Role is Required" : "";
    const handleCompany = (userForm) => {
        // Regex to allow letters, numbers, spaces, and dots.
        const nameRegex = /^[A-Za-z0-9.\s]+$/;

        if (userForm.user_company) {
            // Check for SQL injection patterns
            const sqlInjectionRegex = /(\bSELECT\b|\bINSERT\b|\bDELETE\b|\bUPDATE\b|\bDROP\b|\b--\b|;\s*$)/i;

            if (sqlInjectionRegex.test(userForm.user_company)) {
                return "Input contains potentially dangerous SQL keywords.";
            }

            // Validate the company name against the updated regex
            if (!nameRegex.test(userForm.user_company)) {
                return "Only letters, numbers, spaces, and dots are allowed.";
            }
        }

        return "";
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        // Check for duplicates in users array for user_email and user_mobile
        if (name === "user_email") {
            const emailExists = users.some(user => user.user_email === value);
            if (emailExists) {
                error = "Email already exists";
            } else {
                error = handleEmail({ user_email: value });
            }
            setErrors({ ...errorMsg, user_email: error });
            return;
        }

        if (name === "user_mobile") {
            const mobileExists = users.some(user => user.user_mobile === value);
            if (mobileExists) {
                error = "Mobile number already exists";
            } else {
                error = handleMobile({ user_mobile: value });
            }
            setErrors({ ...errorMsg, user_mobile: error });
            return;
        }

        switch (name) {
            case "user_name":
                error = handleName({ user_name: value });
                setErrors({ ...errorMsg, user_name: error });
                break;
            case "user_email":
                error = handleEmail({ user_email: value });
                setErrors({ ...errorMsg, user_email: error });
                break;
            case "user_mobile":
                error = handleMobile({ user_mobile: value });
                setErrors({ ...errorMsg, user_mobile: error });
                break;
            case "user_address":
                error = handleAddress({ user_address: value });
                setErrors({ ...errorMsg, user_address: error });
                break;
            case "user_role":
                error = handleRole({ user_role: value });
                setErrors({ ...errorMsg, user_role: error });
                break;
            case "user_company":
                error = handleCompany({ user_company: value });
                setErrors({ ...errorMsg, user_company: error });
                break;
            default:
                break;
        }
    }

    const handleJobSelect = useCallback((selectedOption) => {
        setUserForm(prevState => ({ ...prevState, user_jobtitle: selectedOption.value }));
    }, [setUserForm]);

    const handleRoleSelect = useCallback((selectedOption) => {
        if (decoded?.user_role === "Admin" && selectedOption.value === "Super Admin") {
            swal("Error", "Admins cannot assign the role 'Super Admin'", "error");
            return;
        }
        setUserForm(prevState => ({ ...prevState, user_role: selectedOption.value }));
        setErrors(prevErrors => ({ ...prevErrors, user_role: "" })); // Clear error on change
    }, [setUserForm, setErrors, decoded]);

    const handleAccountSelect = useCallback((selectedOption) => {
        setUserForm(prevState => ({ ...prevState, user_account: selectedOption.value }));
    }, [setUserForm]);

    const handleAccessSelect = useCallback((selectedOption) => {
        setUserForm(prevState => ({ ...prevState, user_access: selectedOption.value }));
    }, [setUserForm]);

    const jobOptions = useMemo(() => 
        job?.slice().sort((a, b) => a.job_name.localeCompare(b.job_name))
            .map(ele => ({ label: ele.job_name, value: ele.job_name })),
    [job]);

    const roleOptions = useMemo(() => 
        role?.slice().sort((a, b) => a.role_name.localeCompare(b.role_name))
            .map(ele => ({ label: ele.role_name, value: ele.role_name })),
    [role]);

    const accountOptions = useMemo(() => 
        accountStatus?.slice().sort((a, b) => a.account_name.localeCompare(b.account_name))
            .map(ele => ({ label: ele.account_name, value: ele.account_name })),
    [accountStatus]);

    const accessOptions = useMemo(() => 
        accessStatus?.slice().sort((a, b) => a.access_name.localeCompare(b.access_name))
            .map(ele => ({ label: ele.access_name, value: ele.access_name })),
    [accessStatus]);

    //****************************************************************************************************************************************** */
    // Construct the dynamic profile picture URL
    const baseUrl = window.location.origin; // Get the current base URL
    const findUserIndexById = (id) => {
        if (users && users.length > 0 && id !== undefined) {
            return users.findIndex((user) => user.user_id === id);
        }
        return -1;
    };

    // Get the index of the user based on id
    const userIndex = findUserIndexById(id);

    // Construct the profile picture URL based on the user index
    const profilePictureUrl = userIndex !== -1
        ? `${baseUrl}/${users[userIndex].user_photo}`
        : "/src/assets/img/profiles/user-1.jpg";
    //******************************************************************************************************************************************* */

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
        // <main>
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">{id ? "Edit" : "Add"} User</h2>
                            </div>
                            <div className="col-6">&nbsp;</div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Starts */}
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            {userForm && (
                                <form encType="multipart/form-data">
                                    <div className="row">
                                        <div className="col-lg-4">
                                            <div className="text-center">
                                                {/* <span className="profile_picture" style={{ backgroundImage: url(${userForm.user_photo}) }}></span> */}
                                                {/* <span className="profile_picture" style={{ backgroundImage: url(${userForm.user_photo ? URL.createObjectURL(userForm.user_photo) : ""}) }}></span> */}
                                                <img className="profile_picture" src={userPreview ? userPreview : profilePictureUrl} alt="" />
                                                <h2 className="my- 4">{userForm.user_name}</h2>
                                            </div>
                                        </div>
                                        <div className="col-lg-8">
                                            <h3 className="d-inline-block">Profile</h3>
                                            <div className="separator mb-3"></div>
                                            <table width="100%" className="text-muted">
                                                <tbody>
                                                    <tr>
                                                        <td width="40%">Name</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <input
                                                                type="text"
                                                                name="user_name"
                                                                value={userForm.user_name}
                                                                className="form-control"
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    // Allow input only if length is less than or equal to 40 characters
                                                                    if (value.length < 40) {
                                                                        handleChange(e);
                                                                    }
                                                                }}
                                                                onBlur={handleFocusValidation} />
                                                            {errorMsg.user_name && <span className="text-danger">{errorMsg.user_name}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">E-mail ID</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <input
                                                                type="text"
                                                                name="user_email"
                                                                value={userForm.user_email}
                                                                className="form-control"
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    // Allow input only if length is less than or equal to 40 characters
                                                                    if (value.length < 50) {
                                                                        handleChange(e);
                                                                    }
                                                                }}
                                                                onBlur={handleFocusValidation} />
                                                            {errorMsg.user_email && <span className="text-danger">{errorMsg.user_email}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Mobile</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <input
                                                                type="text"
                                                                name="user_mobile"
                                                                value={userForm.user_mobile}
                                                                className="form-control"
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    // Allow input only if length is less than or equal to 40 characters
                                                                    if (value.length < 20) {
                                                                        handleChange(e);
                                                                    }
                                                                }}
                                                                onBlur={handleFocusValidation} />
                                                            {errorMsg.user_mobile && <span className="text-danger">{errorMsg.user_mobile}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Job Title</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <Select
                                                                styles={customStyles1}
                                                                options={jobOptions}
                                                                value={jobOptions.find(option => option.value === userForm.user_jobtitle) || null}
                                                                onChange={handleJobSelect}
                                                                onBlur={handleFocusValidation}
                                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                                menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                                            />
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Company</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <input type="text" name="user_company" value={userForm.user_company} className="form-control" placeholder="" onChange={handleChange} onBlur={handleFocusValidation} />
                                                            {errorMsg.user_company && <span className="text-danger">{errorMsg.user_company}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Address</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <input type="text" name="user_address" value={userForm.user_address} className="form-control" placeholder="" onChange={handleChange} onBlur={handleFocusValidation} />
                                                            {errorMsg.user_address && <span className="text-danger">{errorMsg.user_address}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Profile Photo</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <div className="input-group">
                                                                <div className="custom-file">
                                                                    {/* <input
                                                                        type="file"
                                                                        accept="image/png, image/gif, image/jpeg"
                                                                        name="user_photo"
                                                                        onChange={(event) => {
                                                                            setUserForm({ ...userForm, user_photo: event.currentTarget.files[0] });
                                                                            if (event.currentTarget.files && event.currentTarget.files[0]) {
                                                                                let reader = new FileReader();
                                                                                reader.onload = (e) => {
                                                                                    setUserPreview(e.target.result); // Set preview image URL in state
                                                                                };
                                                                                reader.readAsDataURL(event.currentTarget.files[0]);
                                                                            }
                                                                        }}
                                                                        className="form-control"
                                                                    /> */}
                                                                    <input
                                                                        type="file"
                                                                        accept="image/png, image/gif, image/jpeg"
                                                                        name="user_photo"
                                                                        onChange={(event) => {
                                                                            const file = event.currentTarget.files[0];

                                                                            // Set the image file in the form data
                                                                            setUserForm({ ...userForm, user_photo: file });

                                                                            // If there is a file, create a preview
                                                                            if (file) {
                                                                                const reader = new FileReader();
                                                                                reader.onload = (e) => {
                                                                                    setUserPreview(e.target.result); // Set the preview image URL
                                                                                };
                                                                                reader.readAsDataURL(file);
                                                                            } else {
                                                                                setUserPreview(""); // Clear preview if no file is selected
                                                                            }
                                                                        }}
                                                                        className="form-control"
                                                                    />

                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-4"><span>&nbsp;</span></div>
                                        {/* Status */}
                                        <div className="col-lg-8">
                                            <h3 className="d-inline-block mt-4">Status</h3>
                                            <div className="separator mb-3"></div>
                                            <table width="100%" className="text-muted">
                                                <tbody>
                                                    <tr>
                                                        <td width="40%">Role</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <Select
                                                                styles={customStyles1}
                                                                options={roleOptions}
                                                                value={roleOptions.find(option => option.value === userForm.user_role) || null}
                                                                onChange={handleRoleSelect}
                                                                onBlur={handleFocusValidation}
                                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                                menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                                            />
                                                            {errorMsg.user_role && <span className="text-danger">{errorMsg.user_role}</span>}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Attendant</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <div className="custom-control custom-radio mt-2 mb-2">
                                                                <input
                                                                    type="checkbox"
                                                                    className="custom-control-input"
                                                                    checked={userForm.attendant === 'Yes'}
                                                                    onChange={(e) => setUserForm({ ...userForm, attendant: e.target.checked ? 'Yes' : 'No' })}
                                                                    id="flexCheckDefault"
                                                                />
                                                                <label className="custom-control-label text-dark" htmlFor="flexCheckDefault">Attendant</label>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Account Status</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <Select
                                                                styles={customStyles1}
                                                                options={accountOptions}
                                                                value={accountOptions.find(option => option.value === userForm.user_account)}
                                                                onChange={handleAccountSelect}
                                                                onBlur={handleFocusValidation}
                                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                                menuPosition="fixed" // Dro
                                                                // isDisabled={index ? false : true} // Conditionally disable based on index
                                                                isDisabled
                                                            />
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Access Status</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <Select
                                                                styles={customStyles1}
                                                                options={accessOptions}
                                                                value={accessOptions.find(option => option.value === userForm.user_access)}
                                                                onChange={handleAccessSelect}
                                                                onBlur={handleFocusValidation}
                                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                                menuPosition="fixed"
                                                            />
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                        <div className="col-lg-4"><span>&nbsp;</span></div>
                                        <div className="col-lg-8">
                                            {alert.visible && (
                                                <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2 mb-2`} role="alert">
                                                    <strong className="mr-1">
                                                        {alert.type === "success" ? (
                                                            <>
                                                                <i className="fas fa-check-circle"></i> Success!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className="fas fa-exclamation-circle"></i> Error!
                                                            </>
                                                        )}
                                                    </strong> {alert.message}
                                                    <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
                                                        <span aria-hidden="true">&times;</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="col-lg-4"><span>&nbsp;</span></div>
                                        <div className="col-lg-8">
                                            <button onClick={handleSubmit} className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state">{loading ? <span class="spinner-border spinner-border-sm"></span> : id ? "Update" : "Submit"}</button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {/* Row 1 Ends */}
        </div>
        // </main>
    );
}
export default UsersForm;