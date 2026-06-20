import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import http from "../services/httpService";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Select from "react-select";

function ImportForm({ decoded }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const { index, id } = useParams();
  const [userForm, setUserForm] = useState({
    patient_name: "",
    patient_department: "",
    patient_gender: "",
    patient_age: "",
    patient_month: "",
    contact_person_name: "",
    contact_person_mobile: "",
    patient_country: "",
    patient_mobile: "",
    patient_email: "",
    assign_to: "",
    patient_height: "",
    patient_weight: "",
    relation: "",
    referredBy: "IMW",
  });

  const [errorMsg, setErrors] = useState({});
  const [department, setDepartment] = useState([]);
  const [assign, setAssign] = useState([]);
  const [gender, setGender] = useState([]);
  const [country, setCountry] = useState([]);
  const [datas, setData] = useState([]);
  const [relations, setRelation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [referred, setReferred] = useState([]);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
  const [isPending, setPending] = useState(false);

  // age, month Select Starts***************************
  const yearDropdown = [];
  for (let i = 1; i <= 100; i++) {
    yearDropdown.push(i.toString());
  }
  const monthDropdown = [];
  for (let i = 0; i <= 11; i++) {
    monthDropdown.push(i.toString());
  }
  const handleYearSelect = (selectedOption) => {
    setUserForm({ ...userForm, patient_age: selectedOption.value });
  };
  const handleMonthSelect = (selectedOption) => {
    setUserForm({ ...userForm, patient_month: selectedOption.value });
  };
  const yearOptions = yearDropdown.map((ele) => ({
    label: ele,
    value: ele,
  }));
  const monthOptions = monthDropdown.map((ele) => ({
    label: ele,
    value: ele,
  }));
  // age, month Select Ends***************************

  const resetForm = () => {
    setUserForm({
      patient_name: "",
      patient_department: "",
      patient_gender: null,
      patient_age: null,
      patient_month: null,
      contact_person_name: "",
      contact_person_mobile: "",
      patient_country: null,
      patient_mobile: "",
      patient_email: "",
      assign_to: null,
      patient_height: "",
      patient_weight: "",
      relation: "",
      referredBy: "IMW",
    });
  };
  const [addMode, setAddMode] = useState("new"); // "new" or "existing"

  // When an existing patient is selected
  const handleExistingPatientSelect = (selectedOption) => {
    const selectedPatient = datas.find(
      (p) => p.unique_id === selectedOption.value
    );
    if (selectedPatient) {
      setUserForm(selectedPatient);
    }
  };

  const patientOptions = datas.map((p) => ({
    label: p.patient_name,
    value: p.unique_id,
  }));

  const fetchedData = async () => {
    try {
      if (id) {
        const response = await http.get(`/import_patient/${id}`);
        const { data } = response;
        setUsers(data.fileElements);
        // Set the userForm state with fetched data if in edit mode
        if (index) {
          setUserForm(data.fileElements[index]);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchedData();
  }, [id]);

  useEffect(() => {
    const fetchData = async (url, setState) => {
      try {
        const response = await http.get(url);
        setState(response.data);
      } catch (error) {
        console.error(`Error fetching data from ${url}:`, error);
      }
    };

    fetchData("/department", setDepartment);
    fetchData("/referredBy", setReferred);
    fetchData("/userData", setAssign);
    fetchData("/gender", setGender);
    fetchData("/country", setCountry);
    fetchData("/patient_list", (data) => setData(data.patientlist));
    fetchData("/relation", setRelation);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    handleFocusValidation(e);
    setUserForm({ ...userForm, [name]: value });
  };

  const postData = async (url, obj) => {
    try {
      let response = await http.post(url, obj);

      if (response.status === 200 || response.status === 201) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        resetForm();
      } else if (response.status === 400) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      if (ex.response) {
        setAlert({
          visible: true,
          message: ex.response.data.message,
          type: "error",
        });
      }
    } finally {
      setLoading(false);
      setPending(false);
    }
  };

  const putData = async (url, obj) => {
    try {
      let response = await http.put(url, obj);

      if (response.status === 200) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
      } else if (response.status === 400) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      if (ex.response) {
        setAlert({
          visible: true,
          message: ex.response.data.message,
          type: "error",
        });
      }
    } finally {
      setLoading(false);
      setPending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let errors = validateAll();
    if (isValid(errors)) {
      setLoading(true);
      setPending(true);
      const name = decoded.user_name;
      const generatedBy = decoded.user_role;
      const email = decoded.user_email;

      // Create userForm1 with conditional properties
      const userForm1 = {
        ...userForm,
        ...(userForm.assign_to
          ? {
              name,
              assigned_person_email: email,
              generatedBy,
            }
          : {}),
      };

      index
        ? putData(`/patientEdit/${index}/${id}`, userForm1)
        : postData("/addPatient", userForm1);
      // : postData("/addPatient", [userForm1]);
    } else {
      setErrors(errors);
    }
  };

  // Validation code
  const isValid = (error) => {
    let keys = Object.keys(error);
    let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
    return count === 0;
  };

  const validateAll = () => {
    let errors = {};
    errors.patient_name = handleName(userForm.patient_name);
    errors.patient_email = handleEmail(userForm.patient_email);
    errors.patient_mobile = handleMobile(userForm.patient_mobile);
    errors.contact_person_name = handlePersonName(userForm.contact_person_name);
    errors.contact_person_mobile = handlePersonMobile(
      userForm.contact_person_mobile
    );
    errors.patient_country = handleCountry(userForm.patient_country);
    errors.relation = handleRelation(userForm.relation);
    errors.patient_gender = handleGender(userForm.patient_gender);
    errors.patient_department = handleDepartment(userForm.patient_department);
    errors.assign_to = handleAssign(userForm.assign_to);

    // Exclude current record in edit mode using unique_id (if available)
    const currentUniqueId = userForm.unique_id;

    // // Check for mobile duplicate only if value is entered
    // if (userForm.patient_mobile) {
    //   const duplicateMobile = datas.find(
    //     (record) =>
    //       record.patient_mobile === userForm.patient_mobile &&
    //       record.unique_id !== currentUniqueId // exclude same record in edit mode
    //   );
    //   if (duplicateMobile) {
    //     errors.patient_mobile = "Mobile Number already exists.";
    //   }
    // }

    // // Check for email duplicate only if value is entered
    // if (userForm.patient_email) {
    //   const duplicateEmail = datas.find(
    //     (record) =>
    //       record.patient_email === userForm.patient_email &&
    //       record.unique_id !== currentUniqueId // exclude current record in edit mode
    //   );
    //   if (duplicateEmail) {
    //     errors.patient_email = "Email already exists.";
    //   }
    // }

    // // Optional: Check if same relation already exists under same department
    // const duplicateRelation = datas.find(record =>
    //     record.relation === userForm.relation &&
    //     record.patient_department === userForm.patient_department &&
    //     record.unique_id !== currentUniqueId
    // );
    // if (duplicateRelation) {
    //     errors.relation = "Data exists, select other option.";
    // }

    return errors;
  };

  const handleName = (value) => {
    value = value.trim();
    const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;

    if (!value) {
      return "Name is required";
    }

    if (!nameRegex.test(value)) {
      return "Each word should start with a capital letter and only letters and numbers are allowed";
    }

    if (value.length > 40) {
      return "Name should be less than 40 characters";
    }

    return "";
  };

  const handleEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // If empty, no validation error (optional field)
    if (!value) return "";

    if (!emailRegex.test(value)) {
      return "Not a valid email";
    }

    if (value.length > 50) {
      return "Email should be less than 50 characters";
    }

    return "";
  };

  const handleMobile = (value) => {
    // Regular expression to match a valid mobile number with an optional country code
    const mobileRegex = /^\+?[0-9]*$/;
    if (!value) return "Mobile Number is Required";

    // Check if the mobile number contains only valid characters (numbers and an optional +)
    if (!mobileRegex.test(value)) {
      return "The mobile number can only contain numbers and an optional + for the country code";
    }

    // Ensure the number starts with + for country code
    if (value.charAt(0) !== "+") {
      return "The mobile number must start with a country code (e.g., +1, +44)";
    }

    // Check for length restrictions (max 20 characters)
    if (value.length > 20) {
      return "The mobile number should be less than 20 digits including the country code";
    }

    return "";
  };

  const handlePersonName = (value) => {
    const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
    if (value && !nameRegex.test(value)) {
      return "Each word should start with a capital letter and only letters and numbers are allowed";
    }
    if (value.length > 40) {
      return "Name should be less than 40 characters";
    }
    return "";
  };

  const handlePersonMobile = (value) => {
    // Regular expression to match a valid mobile number with an optional country code
    const mobileRegex = /^\+?[0-9]*$/;

    // Check if the input field is not empty
    if (value) {
      // Check if the mobile number contains only valid characters (numbers and an optional +)
      if (!mobileRegex.test(value)) {
        return "The mobile number can only contain numbers and an optional + for the country code";
      }

      // Ensure the number starts with + for country code
      if (value.charAt(0) !== "+") {
        return "The mobile number must start with a country code (e.g., +1, +44)";
      }

      // Check for length restrictions (max 20 characters)
      if (value.length > 20) {
        return "The mobile number should be less than 20 digits including the country code";
      }
    }

    return ""; // No error if the field is empty
  };

  const handleCountry = (value) => {
    if (!value) {
      return "Select country";
    }
    return "";
  };

  const handleRelation = (value) => {
    if (!value) {
      return "Select relation";
    }
    return "";
  };

  const handleDepartment = (value) => {
    if (!value) {
      return "Select department";
    }
    return "";
  };

  const handleGender = (value) => {
    return "";
  };

  const handleAssign = (value) => {
    if (decoded.user_role === "Medical Assistant" && !value) {
      return "Assign is required for Medical Assistant";
    }
    return "";
  };

  const handleFocusValidation = (e) => {
    const { name, value } = e.target;
    let error = "";

    switch (name) {
      case "patient_name":
        error = handleName(value);
        setErrors({ ...errorMsg, patient_name: error });
        break;
      case "patient_email":
        error = handleEmail(value);
        setErrors({ ...errorMsg, patient_email: error });
        break;
      case "patient_mobile":
        error = handleMobile(value);
        setErrors({ ...errorMsg, patient_mobile: error });
        break;
      case "patient_department":
        error = handleDepartment(value);
        setErrors({ ...errorMsg, patient_department: error });
        break;
      case "patient_gender":
        error = handleGender(value);
        setErrors({ ...errorMsg, patient_gender: error });
        break;
      case "contact_person_name":
        error = handlePersonName(value);
        setErrors({ ...errorMsg, contact_person_name: error });
        break;
      case "contact_person_mobile":
        error = handlePersonMobile(value);
        setErrors({ ...errorMsg, contact_person_mobile: error });
        break;
      case "patient_country":
        error = handleCountry(value);
        setErrors({ ...errorMsg, patient_country: error });
        break;
      case "patient_relation":
        error = handleRelation(value);
        setErrors({ ...errorMsg, patient_relation: error });
        break;
      case "assign_to":
        error = handleAssign(value);
        setErrors({ ...errorMsg, assign_to: error });
        break;
      default:
        break;
    }
  };

  // relation Select...
  const handleRelationSelect = (selectedOption) => {
    setUserForm({ ...userForm, relation: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      relation: "", // Clear error on change
    }));
  };
  const relationOptions = relations
    .sort((a, b) => a.relation_name.localeCompare(b.relation_name))
    .map((ele) => ({
      label: ele.relation_name,
      value: ele.relation_name,
    }));

  //Referred By....
  const handleReferredBySelect = (selectedOption) => {
    setUserForm({ ...userForm, referredBy: selectedOption.value });
  };
  const referredByOptions = referred
    .sort((a, b) => a.referred_name.localeCompare(b.referred_name))
    .map((ele) => ({
      label: ele.referred_name,
      value: ele.referred_name,
    }));

  const handleDepartmentSelect = (selectedOption) => {
    setUserForm({ ...userForm, patient_department: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_department: "", // Clear any existing errors related to patient_department
    }));
  };
  const departmentOptions = department
    .sort((a, b) => a.department_name.localeCompare(b.department_name))
    .map((ele) => ({
      label: ele.department_name,
      value: ele.department_name,
    }));
  const handleAssignSelect = (selectedOption) => {
    setUserForm({ ...userForm, assign_to: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      assign_to: "", // Clear any existing errors related to patient_department
    }));
  };

  // Check if assign and assign.userData are defined before filtering
  const assignOptions =
    assign && assign.userData
      ? assign.userData
          .filter((ele) => ele.user_role === "Medical Assistant")
          .sort((a, b) => a.user_name.localeCompare(b.user_name))
          .map((ele) => ({
            label: ele.user_name,
            value: ele.user_name,
          }))
      : [];

  // Gender Select...
  const handleGenderSelect = (selectedOption) => {
    setUserForm({ ...userForm, patient_gender: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_gender: "", // Clear error on change
    }));
  };
  const genderOptions = gender
    .sort((a, b) => a.gender_name.localeCompare(b.gender_name))
    .map((ele) => ({
      label: ele.gender_name,
      value: ele.gender_name,
    }));

  // Country_name Select...
  const handleCountrySelect = (selectedOption) => {
    setUserForm({ ...userForm, patient_country: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_country: "", // Clear error on change
    }));
  };

  const countryOptions = country
    .sort((a, b) => a.country_name.localeCompare(b.country_name))
    .map((country) => ({
      label: country.country_name,
      value: country.country_name,
    }));

  const customStyles1 = {
    control: (provided, state) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
      backgroundColor: state.isDisabled ? "#f5f5f5" : "#fff", // Disabled mode background
      color: state.isDisabled ? "#333" : "#000", // Darker text in disabled mode
      opacity: 1, // Ensure text is not faded
    }),
    menu: (provided) => ({
      ...provided,
      marginTop: 0,
      borderRadius: 0,
      border: "1px solid #ccc",
      boxShadow: "none",
    }),
    menuList: (provided) => ({
      ...provided,
      padding: 0,
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused ? "#009788" : "#fff",
      color: "#333",
    }),
    singleValue: (provided, state) => ({
      ...provided,
      color: state.isDisabled ? "#333" : "#000", // Dark text in disabled mode
      opacity: 1,
    }),
    placeholder: (provided, state) => ({
      ...provided,
      color: state.isDisabled ? "#555" : "#888", // Darker placeholder when disabled
    }),
  };
  const customStylesYear = {
    control: (provided, state) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
      backgroundColor: state.isDisabled ? "#f5f5f5" : "#fff", // halka background
      opacity: 1, // default react-select opacity ko override
    }),
    singleValue: (provided, state) => ({
      ...provided,
      color: state.isDisabled ? "#333" : "#333", // disabled me bhi dark text
      opacity: 1,
    }),
    placeholder: (provided, state) => ({
      ...provided,
      color: state.isDisabled ? "#666" : "#aaa", // disabled placeholder thoda readable
      opacity: 1,
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused ? "#009788" : "#fff",
      color: "#333",
    }),
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="d-inline">
            <div className="row">
              <div className="col-6">
                <h2 className="p-2">{index ? "Edit" : "Add"} Patient</h2>
              </div>
              <div className="col-6">&nbsp;</div>
            </div>
          </div>
          <img
            src="/src/assets/al-images/line.svg"
            width="100%"
            height="3px"
            className="separator mb-3"
          />
        </div>
      </div>
      {/* Row 1 Starts */}
      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              <div className="row">
                <div className="mb-3">
                  <label>
                    <input
                      type="radio"
                      value="new"
                      checked={addMode === "new"}
                      onChange={() => {
                        setAddMode("new");
                        resetForm();
                      }}
                    />{" "}
                    Add New Patient
                  </label>
                  <label className="ml-3">
                    <input
                      type="radio"
                      value="existing"
                      checked={addMode === "existing"}
                      onChange={() => setAddMode("existing")}
                    />{" "}
                    Add Existing Patient
                  </label>
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-id-card mr-1"></i> Patient Name
                  </p>
                </div>
                <div className="col-sm-5">
                  {addMode === "new" ? (
                    <input
                      type="text"
                      name="patient_name"
                      value={userForm.patient_name}
                      className="form-control"
                      placeholder=""
                      onChange={handleChange}
                      readOnly={addMode === "existing"}
                    />
                  ) : (
                    <Select
                      styles={customStyles1}
                      options={patientOptions}
                      value={patientOptions.find(
                        (opt) => opt.value === userForm.unique_id
                      )}
                      onChange={handleExistingPatientSelect}
                      placeholder="Select Patient..."
                    />
                  )}
                </div>
              </div>

              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="fad fa-envelope mr-1"></i> Patient E-mail
                  </p>
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    name="patient_email"
                    value={userForm.patient_email}
                    className="form-control"
                    placeholder=""
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow input only if length is less than or equal to 40 characters
                      if (value.length < 50) {
                        handleChange(e);
                      }
                    }}
                    onBlur={handleFocusValidation}
                    readOnly={addMode === "existing"}
                  />
                  {errorMsg.patient_email && (
                    <span className="text-danger">
                      {errorMsg.patient_email}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-phone-square-alt mr-1"></i> Patient
                    Mobile
                  </p>
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    name="patient_mobile"
                    value={userForm.patient_mobile}
                    className="form-control"
                    placeholder=""
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow input only if length is less than or equal to 40 characters
                      if (value.length < 20) {
                        handleChange(e);
                      }
                    }}
                    onBlur={handleFocusValidation}
                    readOnly={addMode === "existing"}
                  />
                  {errorMsg.patient_mobile && (
                    <span className="text-danger">
                      {errorMsg.patient_mobile}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-user-headset mr-1"></i> Height & Weight
                  </p>
                </div>
                <div className="col-sm-3 col-6">
                  {/* <label htmlFor="">Height</label> */}
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      name="patient_height"
                      value={userForm.patient_height}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow only non-negative numbers and restrict to a maximum of 6 digits
                        if (
                          value === "" ||
                          (/^[0-9]*\.?[0-9]*$/.test(value) && value.length <= 3)
                        ) {
                          handleChange(e);
                        }
                      }}
                      placeholder="Height..."
                      onBlur={handleFocusValidation}
                      readOnly={addMode === "existing"}
                    />
                    <div className="input-group-append">
                      <span className="input-group-text">cm</span>
                    </div>
                  </div>
                </div>
                <div className="col-sm-2 col-6">
                  {/* <label htmlFor="">Weight</label> */}
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      name="patient_weight"
                      value={userForm.patient_weight}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow only non-negative numbers and restrict to a maximum of 6 digits
                        if (
                          value === "" ||
                          (/^[0-9]*\.?[0-9]*$/.test(value) && value.length <= 3)
                        ) {
                          handleChange(e);
                        }
                      }}
                      placeholder="Weight..."
                      onBlur={handleFocusValidation}
                      readOnly={addMode === "existing"}
                    />
                    <div className="input-group-append">
                      <span className="input-group-text">kg</span>
                    </div>
                  </div>
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-hospital-symbol mr-1"></i> Department
                  </p>
                </div>
                <div className="col-sm-5">
                  <Select
                    styles={customStyles1}
                    menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                    menuPosition="fixed"
                    options={departmentOptions}
                    value={
                      departmentOptions.find(
                        (option) => option.value === userForm.patient_department
                      ) || null
                    }
                    onChange={handleDepartmentSelect}
                    onBlur={handleFocusValidation}
                    placeholder="Select Department..."
                  />
                  {errorMsg.patient_department && (
                    <span className="text-danger">
                      {errorMsg.patient_department}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="icon-Age-B mr-1"></i> Patient Age
                  </p>
                </div>
                <div className="col-sm-3 col-6">
                  {/* <label htmlFor="">Year</label> */}
                  <Select
                    options={yearOptions}
                    value={
                      yearOptions.find(
                        (option) => option.value === userForm.patient_age
                      ) || null
                    }
                    onChange={handleYearSelect}
                    placeholder="Year..."
                    isDisabled={addMode === "existing"}
                    styles={customStylesYear}
                  />
                </div>
                <div className="col-sm-2 col-6">
                  {/* <label htmlFor="">Month</label> */}
                  <Select
                    options={monthOptions}
                    value={
                      monthOptions.find(
                        (option) => option.value === userForm.patient_month
                      ) || null
                    }
                    onChange={handleMonthSelect}
                    placeholder="Month..."
                    isDisabled={addMode === "existing"}
                    styles={customStylesYear}
                  />
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-globe-americas mr-1"></i>Patient
                    Country
                  </p>
                </div>
                <div className="col-sm-5">
                  <Select
                    styles={customStyles1}
                    options={countryOptions}
                    value={
                      countryOptions.find(
                        (option) => option.value === userForm.patient_country
                      ) || null
                    }
                    onChange={handleCountrySelect}
                    onBlur={handleFocusValidation}
                    menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                    menuPosition="fixed"
                    placeholder="Select Country..."
                    isDisabled={addMode === "existing"}
                  />
                  {errorMsg.patient_country && (
                    <span className="text-danger">
                      {errorMsg.patient_country}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-user-check mr-1"></i> Contact Person
                    Name
                  </p>
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    name="contact_person_name"
                    value={userForm.contact_person_name}
                    className="form-control"
                    placeholder=""
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow input only if length is less than or equal to 40 characters
                      if (value.length < 40) {
                        handleChange(e);
                      }
                    }}
                    readOnly={addMode === "existing"}
                    onBlur={handleFocusValidation}
                  />
                  {errorMsg.contact_person_name && (
                    <span className="text-danger">
                      {errorMsg.contact_person_name}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-phone-volume mr-1"></i> Contact Person
                    Mobile
                  </p>
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    name="contact_person_mobile"
                    value={userForm.contact_person_mobile}
                    className="form-control"
                    placeholder=""
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow input only if length is less than or equal to 40 characters
                      if (value.length < 20) {
                        handleChange(e);
                      }
                    }}
                    readOnly={addMode === "existing"}
                    onBlur={handleFocusValidation}
                  />
                  {errorMsg.contact_person_mobile && (
                    <span className="text-danger">
                      {errorMsg.contact_person_mobile}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="icon-Gender-B mr-1"></i> Patient Gender
                  </p>
                </div>
                <div className="col-sm-5">
                  <Select
                    styles={customStyles1}
                    options={genderOptions}
                    value={
                      genderOptions.find(
                        (option) => option.value === userForm.patient_gender
                      ) || null
                    }
                    onChange={handleGenderSelect}
                    onBlur={handleFocusValidation}
                    menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                    menuPosition="fixed"
                    placeholder="Select Gender..."
                    isDisabled={addMode === "existing"}
                  />
                  {errorMsg.patient_gender && (
                    <span className="text-danger">
                      {errorMsg.patient_gender}
                    </span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="icon-Gender-B mr-1"></i> Patient Relation
                  </p>
                </div>
                <div className="col-sm-5">
                  <Select
                    styles={customStyles1}
                    options={relationOptions}
                    value={
                      relationOptions.find(
                        (option) => option.value === userForm.relation
                      ) || null
                    }
                    onChange={handleRelationSelect}
                    menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                    menuPosition="fixed"
                    placeholder="Select Relation..."
                    isDisabled={addMode === "existing"}
                    onBlur={handleFocusValidation}
                  />
                  {errorMsg.relation && (
                    <span className="text-danger">{errorMsg.relation}</span>
                  )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0">
                    <i className="far fa-user-check mr-1"></i> Assigned To
                  </p>
                </div>
                <div className="col-sm-5">
                  <Select
                    styles={customStyles1}
                    options={assignOptions}
                    value={
                      assignOptions.find(
                        (option) => option.value === userForm.assign_to
                      ) || null
                    }
                    onChange={handleAssignSelect}
                    menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                    menuPosition="fixed"
                    onBlur={handleFocusValidation}
                    placeholder="Select Assigned..."
                  />
                  {decoded.user_role === "Medical Assistant" &&
                    errorMsg.assign_to && (
                      <span className="text-danger">{errorMsg.assign_to}</span>
                    )}
                </div>
              </div>
              <hr />
              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0"></p>
                </div>
                <div className="col-sm-5">
                  {alert.visible && (
                    <div
                      className={`alert alert-${
                        alert.type === "success" ? "success" : "danger"
                      } alert-dismissible fade show`}
                      role="alert"
                    >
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
                      </strong>{" "}
                      {alert.message}
                      <button
                        type="button"
                        className="close"
                        data-dismiss="alert"
                        aria-label="Close"
                        onClick={() => setAlert({ ...alert, visible: false })}
                      >
                        <span aria-hidden="true">&times;</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="row">
                <div className="col-sm-5">
                  <p className="mb-0"></p>
                </div>
                <div className="col-sm-5">
                  <button
                    onClick={handleSubmit}
                    className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state mt-2"
                    disabled={isPending}
                  >
                    {loading ? (
                      <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                      <>{index ? "Update Patient" : "Submit"}</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Row 1 Ends */}
    </div>
  );
}
export default ImportForm;
