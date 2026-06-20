import { useEffect, useState } from "react";
import http from "../../src/services/httpService";
import Select from "react-select";

const PatientProfileForm = ({
  alert,
  setAlert,
  patient,
  datas,
  onHandleSubmit,
  loading,
  setLoading,
}) => {
  const [formData, setFormData] = useState(
    patient
      ? patient
      : {
          patient_id: "",
          unique_id: "",
          patient_name: "",
          patient_mobile: "",
          patient_gender: "",
          patient_age: "",
          patient_month: "",
          patient_dob: "",
          patient_country: "",
          patient_department: "",
          patient_weight: "",
          patient_height: "",
          relation: "",
        }
  );
  const [data, setData] = useState([]);
  const [gender, setGender] = useState([]);
  const [country, setCountry] = useState([]);
  const [department, setDepartment] = useState([]);
  const [assign, setAssign] = useState([]);
  const [errorMsg, setErrors] = useState({});
  const [relation, setRelation] = useState([]);
  useEffect(() => {
    if (patient) {
      // Initialize form data with default values or values from props
      const initialFormData = {
        patient_id: patient.patient_id || "",
        unique_id: patient.unique_id || "",
        patient_name: patient.patient_name || "",
        patient_mobile: patient.patient_mobile || "",
        patient_gender: patient.patient_gender || "",
        patient_dob: patient.patient_dob || "",
        patient_country: patient.patient_country || "",
        patient_department: patient.patient_department || "",
        patient_age: patient.patient_age || "",
        patient_month: patient.patient_month || "",
        patient_weight: patient.patient_weight || "",
        patient_height: patient.patient_height || "",
        relation: patient.relation || "",
      };
      // Set form data with updated values
      setFormData(initialFormData);
    }
  }, [patient]);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "patient_dob") {
      calculateAgeAndMonth(value);
    }
  };

  const calculateAgeAndMonth = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (months < 0) {
      age--;
      months += 12;
    }

    // Convert age and month to strings
    setFormData((prevFormData) => ({
      ...prevFormData,
      patient_age: `${age}`, // Convert age to string
      patient_month: `${months}`, // Convert month to string
    }));
  };

  const fetchData = async (url, setState) => {
    try {
      const response = await http.get(url);
      const { data } = response;
      setState(data);
    } catch (error) {
      console.error(`Error fetching data from ${url}:`, error);
    }
  };
  useEffect(() => {
    fetchData("/patient_list", (data) => setData(data.patientlist));
    fetchData("/gender", setGender);
    fetchData("/country", setCountry);
    fetchData("/department", setDepartment);
    fetchData("/relation", setRelation);
  }, []);

  // Gender Select...
  const handleGenderSelect = (selectedOption) => {
    setFormData({ ...formData, patient_gender: selectedOption.value });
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
    setFormData({ ...formData, patient_country: selectedOption.value });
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

  // Department Select...
  const handleDepartmentSelect = (selectedOption) => {
    setFormData({ ...formData, patient_department: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_department: "", // Clear error on change
    }));
  };
  const departmentOptions = department
    .sort((a, b) => a.department_name.localeCompare(b.department_name))
    .map((ele) => ({
      label: ele.department_name,
      value: ele.department_name,
    }));

  // relation Select...
  const handleRelationSelect = (selectedOption) => {
    setFormData({ ...formData, relation: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      relation: "", // Clear error on change
    }));
  };
  const relationOptions = relation
    .sort((a, b) => a.relation_name.localeCompare(b.relation_name))
    .map((ele) => ({
      label: ele.relation_name,
      value: ele.relation_name,
    }));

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
    setFormData({ ...formData, patient_age: selectedOption.value });
  };
  const handleMonthSelect = (selectedOption) => {
    setFormData({ ...formData, patient_month: selectedOption.value });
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

  const handleSubmit = (e) => {
    e.preventDefault();

    let errors = validateAll();
    setErrors(errors); // Update the state with the errors

    if (isValid(errors)) {
      setLoading(true);
      const profile = "profile";
      onHandleSubmit(formData, profile);
    } else {
      console.error(
        "Form submission failed. Please fill in all required fields."
      );
    }
  };

  // Validation code:-
  const isValid = (error) => {
    let keys = Object.keys(error);
    let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
    return count === 0;
  };

  const validateAll = () => {
    let errors = {};

    // Handle validations for individual fields
    errors.patient_name = handleName(formData);
    // errors.patient_country = handleCountry(formData);
    errors.patient_mobile = handleMobile(formData); // Required field

    // Filter data by patient_mobile
    const mobileFilteredData = datas.filter(
      (record) => record.patient_mobile === formData.patient_mobile
    );

    // Filter data by patient_email
    const emailFilteredData = datas.filter(
      (record) => record.patient_email === formData.patient_email
    );

    // Determine the filtered data based on availability
    let filteredData;
    if (mobileFilteredData.length > 0 && emailFilteredData.length > 0) {
      // If both mobile and email have matches, use the one with more matches
      filteredData =
        mobileFilteredData.length >= emailFilteredData.length
          ? mobileFilteredData
          : emailFilteredData;
    } else if (mobileFilteredData.length > 0) {
      // If only mobile matches
      filteredData = mobileFilteredData;
    } else {
      // If only email matches
      filteredData = emailFilteredData;
    }

    // Extract unique_ids from filteredData
    const filteredUniqueIds = filteredData.map((record) => record.unique_id);

    // Check for existing data in otherRecords excluding filteredUniqueIds
    const otherRecords = datas.filter(
      (record) => !filteredUniqueIds.includes(record.unique_id)
    );

    // Check for mobile number duplicates in otherRecords
    if (
      otherRecords.some(
        (record) => record.patient_mobile === formData.patient_mobile
      )
    ) {
      errors.patient_mobile = "Mobile Number already exists";
    }

    // // Check for email duplicates in otherRecords
    // if (otherRecords.some(record => record.patient_email === formData.patient_email)) {
    //     errors.patient_email = "Email already exists";
    // }

    // Check if department already exists in the filtered results
    // if (
    //   filteredData.some(
    //     (record) =>
    //       record.patient_department === formData.patient_department &&
    //       record.unique_id !== formData.unique_id
    //   )
    // ) {
    //   errors.patient_department = "Department already exists";
    // }

    // // Check if relation already exists in the filtered results
    // if (
    //   filteredData.some(
    //     (record) =>
    //       record.relation === formData.relation &&
    //       record.patient_department === formData.patient_department &&
    //       record.unique_id !== formData.unique_id
    //   )
    // ) {
    //   errors.relation = "Relation already exists";
    // }

    return errors;
  };

  const handleName = (formData) => {
    const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;

    if (!formData.patient_name) {
      return "Name is required";
    }

    if (!nameRegex.test(formData.patient_name)) {
      return "Each word should start with a capital letter and only letters and numbers are allowed";
    }

    if (formData.patient_name.length > 40) {
      return "Name should be less than 40 characters";
    }

    return "";
  };

  //   const handleCountry = (formData) => {
  //     if (!formData.patient_country) {
  //       return "Select country";
  //     }
  //     return "";
  //   };

  const handleMobile = (formData) => {
    // Regular expression to match a valid mobile number with an optional country code
    const mobileRegex = /^\+?[0-9]*$/;

    // Check if the mobile number is present (required)
    if (!formData.patient_mobile || formData.patient_mobile.trim() === "") {
      return "Mobile Number is Required";
    }

    // Check if the mobile number contains only valid characters (numbers and an optional +)
    if (!mobileRegex.test(formData.patient_mobile)) {
      return "The mobile number can only contain numbers and an optional + for the country code";
    }

    // Ensure the number starts with + for country code
    if (formData.patient_mobile.charAt(0) !== "+") {
      return "The mobile number must start with a country code (e.g., +1, +44)";
    }

    // Check for length restrictions (max 20 characters)
    if (formData.patient_mobile.length > 20) {
      return "The mobile number should be less than 20 digits including the country code";
    }

    return "";
  };

  const handleFocusValidation = (e) => {
    const { name, value } = e.target;
    let error = "";

    switch (name) {
      case "patient_name":
        error = handleName({ patient_name: value });
        break;
      //   case "patient_country":
      //     error = handleCountry({ patient_country: value });
      //     break;
      case "patient_mobile":
        error = handleMobile({ patient_mobile: value });
        break;
      default:
        break;
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const customStyles1 = {
    control: (provided) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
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
      color: "#333", // Dark text color
      cursor: "pointer",
    }),
    singleValue: (provided) => ({
      ...provided,
      color: "#333", // Dark text color for the selected value
    }),
  };

  const inputStyles = {
    width: "100%",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none", // Ensures consistent appearance on iOS Safari
    maxWidth: "100%",
  };

  return (
    <div id="p-profile" className="collapse">
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="far fa-id-card mr-1"></i> PRN:
          </p>
        </div>
        <div className="col-sm-5">
          <input
            type="text"
            className="form-control"
            name="patient_id"
            value={formData.patient_id}
            onChange={handleChange}
            readOnly
          />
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
          <input
            type="text"
            className="form-control"
            name="patient_name"
            value={formData.patient_name}
            onChange={(e) => {
              const value = e.target.value;
              // Allow input only if length is less than or equal to 40 characters
              if (value.length < 40) {
                handleChange(e);
              }
            }}
            onBlur={handleFocusValidation}
          />
          {errorMsg.patient_name && (
            <span className="text-danger">{errorMsg.patient_name}</span>
          )}
        </div>
      </div>
      <hr />
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="far fa-phone-square-alt mr-1"></i> Patient Phone
            Number
          </p>
        </div>
        <div className="col-sm-5">
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              name="patient_mobile"
              value={formData.patient_mobile}
              onChange={(e) => {
                const value = e.target.value;
                // Allow input only if length is less than or equal to 40 characters
                if (value.length < 20) {
                  handleChange(e);
                }
              }}
              onBlur={handleFocusValidation}
            />
          </div>
          {errorMsg.patient_mobile && (
            <span className="text-danger">{errorMsg.patient_mobile}</span>
          )}
        </div>
      </div>
      <hr />
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="icon-Gender-B mr-1"></i> Relation
          </p>
        </div>
        <div className="col-sm-5">
          <Select
            styles={customStyles1}
            options={relationOptions}
            value={relationOptions.find(
              (option) => option.value === formData.relation
            )}
            onChange={handleRelationSelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            // onBlur={handleFocusValidation}
            isDisabled={true}
          />
          {/* {errorMsg.relation && (
            <span className="text-danger">{errorMsg.relation}</span>
          )} */}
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
          <label htmlFor="">Height</label>
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              name="patient_height"
              value={formData.patient_height}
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
              // onBlur={handleFocusValidation}
              disabled
            />
            <div className="input-group-append">
              <span className="input-group-text">cm</span>
            </div>
          </div>
        </div>
        <div className="col-sm-2 col-6">
          <label htmlFor="">Weight</label>
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              name="patient_weight"
              value={formData.patient_weight}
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
              // onBlur={handleFocusValidation}
              disabled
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
            <i className="icon-Gender-B mr-1"></i> Gender
          </p>
        </div>
        <div className="col-sm-5">
          <Select
            styles={customStyles1}
            options={genderOptions}
            value={genderOptions.find(
              (option) => option.value === formData.patient_gender
            )}
            onChange={handleGenderSelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            onBlur={handleFocusValidation}
          />
        </div>
      </div>
      <hr />
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="icon-Calendar-B mr-1"></i> D.O.B
          </p>
        </div>
        <div className="col-sm-5">
          <input
            type="date"
            style={inputStyles}
            className="form-control"
            name="patient_dob"
            value={formData.patient_dob}
            onChange={handleChange}
            onBlur={handleFocusValidation}
          />
        </div>
      </div>
      <hr />
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="icon-Age-B mr-1"></i> Age
          </p>
        </div>
        <div className="col-sm-3 col-6">
          <label htmlFor="">Year</label>
          <Select
            styles={customStyles1}
            options={yearOptions}
            value={yearOptions.find(
              (option) => option.value === formData.patient_age
            )}
            onChange={handleYearSelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            // Disable Select if DOB is selected
            isDisabled={!!formData.patient_dob}
          />
        </div>
        <div className="col-sm-2 col-6">
          <label htmlFor="">Month</label>
          <Select
            styles={customStyles1}
            options={monthOptions}
            value={monthOptions.find(
              (option) => option.value === formData.patient_month
            )}
            onChange={handleMonthSelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            // Disable Select if DOB is selected
            isDisabled={!!formData.patient_dob}
          />
        </div>
      </div>
      <hr />
      <div className="row">
        <div className="col-sm-5">
          <p className="mb-0">
            <i className="far fa-globe-americas mr-1"></i> Country
          </p>
        </div>
        <div className="col-sm-5">
          <Select
            styles={customStyles1}
            options={countryOptions}
            value={countryOptions.find(
              (option) => option.value === formData.patient_country
            )}
            onChange={handleCountrySelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            // onBlur={handleFocusValidation}
            isDisabled={true}
          />
          {/* {errorMsg.patient_country && (
            <span className="text-danger">{errorMsg.patient_country}</span>
          )} */}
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
            options={departmentOptions}
            value={departmentOptions.find(
              (option) => option.value === formData.patient_department
            )}
            onChange={handleDepartmentSelect}
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
            onBlur={handleFocusValidation}
            isDisabled={true} // Department field is read-only
          />
          {/* {errorMsg.patient_department && (
            <span className="text-danger">{errorMsg.patient_department}</span>
          )} */}
        </div>
        <div className="col-sm-5"></div>
        <div className="col-sm-5">
          {alert.visible && (
            <div
              className={`alert alert-${
                alert.type === "success" ? "success" : "danger"
              } alert-dismissible fade show mt-2`}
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
        <div className="col-sm-12">
          <button
            className="btn btn-primary btn-md float-right mt-2 btn-multiple-state"
            onClick={handleSubmit}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm"></span>
            ) : (
              "Update"
            )}
          </button>
        </div>
      </div>
      <hr />
    </div>
  );
};

export default PatientProfileForm;
