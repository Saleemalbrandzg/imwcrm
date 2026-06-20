import React, { useEffect, useMemo, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { pickDropActions } from "../../store/pickDropSlice";
import Select from "react-select";
import JoditEditor from "jodit-react";
import swal from "sweetalert"; // Import SweetAlert
import Datetime from "react-datetime";
import moment from "moment";
import { ErrorMessage, Field, FieldArray, Formik } from "formik";
import * as yup from "yup";
import pdfIcon from "../../assets/pdfImg/pdfIcon.png";
import imgIcon from "../../assets/pdfImg/imgIcon.png";

const validationSchema = yup.object().shape({
  attendant: yup
    .array()
    .of(
      yup
        .string()
        .matches(
          /^([A-Z][a-zA-Z]*\s?)*$/,
          "Each word should start with a capital letter, and special characters are not allowed"
        )
    ),
});
function PickDropEditCollapse({
  onHandleSubmit,
  data1,
  unique_id,
  setUpdated,
}) {
  const [formData, setFormData] = useState({
    pickdrop_hospital: "",
    patient_hospital_id: "",
    pickdrop_date: "",
    pickdrop_from: "",
    pickdrop_to: "",
    pickdrop_noOfPatient: "",
    pickdrop_paragraph: "",
    pickdrop_wheelchair: "",
    pickdrop_ambulance: "",
    pickdrop_attendant: "",
    attendant: [{ name: "" }],
    upload_ticket: [],
    pickdrop_from_address: "",
    pickdrop_to_address: "",
    gps_link_from: "",
    gps_link_to: "",

    driver_name: "",
    driver_mobile: "",
    unique_id: "",
    patient_id: "",
    patient_name: "",
    patient_mobile: "",
    patient_gender: "",
    patient_age: "",
    patient_month: "",
    patient_dob: "",
    patient_country: "",
    contact_person_mobile: "",
    contact_person_name: "",
    patient_department: "",
    patient_height: "",
    patient_weight: "",
    assign_to: "",
  });
  const [gender, setGender] = useState([]);
  const [country, setCountry] = useState([]);
  const [department, setDepartment] = useState([]);
  const [hospital, setHospital] = useState([]);
  const [patientlist, setPatientlist] = useState([]);
  const [patientSel, setPatientsel] = useState("");
  const [pickDropPoints, setPickDropPoints] = useState([]);
  const [userPreview, setUserPreview] = useState("");

  const [errorMsg, setErrors] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const index = unique_id
    ? data1.findIndex((ele) => ele.unique_id === unique_id)
    : -1;
  const patient = index !== -1 ? data1[index] : null;
  const dispatch = useDispatch();
  const [file, setFile] = useState(null); // State to hold the file for preview

  // pdf handling starts*********************
  const isPdf = (type) => {
    return type === "application/pdf";
  };

  //***********************************DATE & TIME PICKER************************************************** */
  const [selectedDate, setSelectedDate] = useState(null);

  const handleDateChange = (date) => {
    if (date && moment(date).isValid()) {
      setSelectedDate(date);
      setFormData({
        ...formData,
        pickdrop_date: moment(date).format("YYYY-MM-DD"),
      });
    } else {
      setFormData({ ...formData, pickdrop_date: "" });
    }
  };

  const formatDate = (date) => {
    return date ? moment(date).format("DD-MMM-YYYY") : "";
  };

  const formatTime = (date) => {
    return date ? moment(date).format("hh:mm A") : "";
  };
  //************************************************************************************** */

  useEffect(() => {
    if (unique_id) {
      const initialFormData = {
        patient_hospital_id: patient.patient_hospital_id || "",
        pickdrop_hospital: patient.pickdrop_hospital || "",
        pickdrop_date: new Date(patient.pickdrop_date) || "",
        pickdrop_from: patient.pickdrop_from || "",
        pickdrop_wheelchair: patient.pickdrop_wheelchair || "",
        pickdrop_to: patient.pickdrop_to || "",
        pickdrop_noOfPatient: patient.pickdrop_noOfPatient || "",
        pickdrop_paragraph: patient.pickdrop_paragraph || "",
        pickdrop_attendant: patient.pickdrop_attendant || "",
        pickdrop_ambulance: patient.pickdrop_ambulance || "",
        driver_name: patient.driver_name || "",
        driver_mobile: patient.driver_mobile || "",
        attendant: Array.isArray(patient.attendant)
          ? patient.attendant
          : JSON.parse(patient.attendant || "[]"),
        // upload_ticket: patient.upload_ticket || '',
        pickdrop_from_address: patient.pickdrop_from_address || "",
        pickdrop_to_address: patient.pickdrop_to_address || "",
        gps_link_from: patient.gps_link_from || "",
        gps_link_to: patient.gps_link_to || "",

        unique_id: patient.unique_id || "",
        patient_id: patient.patient_id || "",
        patient_name: patient.patient_name || "",
        patient_mobile: patient.patient_mobile || "",
        patient_gender: patient.patient_gender || "",
        patient_dob: patient.patient_dob || "",
        patient_country: patient.patient_country || "",
        contact_person_mobile: patient.contact_person_mobile || "",
        contact_person_name: patient.contact_person_name || "",
        patient_department: patient.patient_department || "",
        patient_height: patient.patient_height || "",
        patient_weight: patient.patient_weight || "",
        patient_age: patient.patient_age || "",
        patient_month: patient.patient_month || "",
        patient_month: patient.patient_month || "",
        assign_to: patient.assign_to || "",
        upload_ticket: patient.upload_ticket || [],
      };

      // Update form data for mobile and contact person mobile
      const updatedFormData = {
        ...initialFormData,
      };

      setFormData(updatedFormData);
      setPatientsel(patient.patient_name);
      // Set selected date for Datetime component
      setSelectedDate(new Date(patient.pickdrop_date));
    }
  }, [unique_id]);

  useEffect(() => {
    let updatedFormData = {};
    if (formData.pickdrop_from) {
      const fromAddress = pickDropPoints.find(
        (ele) => ele.points === formData.pickdrop_from
      );
      updatedFormData.pickdrop_from_address = fromAddress
        ? fromAddress.address
        : "";
      updatedFormData.gps_link_from = fromAddress
        ? fromAddress.gps_location
        : "";
    }
    if (formData.pickdrop_to) {
      const toAddress = pickDropPoints.find(
        (ele) => ele.points === formData.pickdrop_to
      );
      updatedFormData.pickdrop_to_address = toAddress ? toAddress.address : "";
      updatedFormData.gps_link_to = toAddress ? toAddress.gps_location : "";
    }

    setFormData((prevData) => ({ ...prevData, ...updatedFormData }));
  }, [formData.pickdrop_from, formData.pickdrop_to, pickDropPoints]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? (checked ? "Yes" : "No") : value;
    setFormData((prevState) => ({
      ...prevState,
      [name]: newValue,
    }));
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  const fetchData = async (
    endpoint,
    setState,
    transformData = (data) => data
  ) => {
    try {
      const response = await http.get(endpoint);
      const { data } = response;
      setState(transformData(data));
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
    }
  };
  useEffect(() => {
    fetchData("/gender", setGender);
    fetchData("/country", setCountry);
    fetchData("/department", setDepartment);
    fetchData("/patient_list", (data) => setPatientlist(data.patientlist));
    fetchData("/hospital", setHospital);
    fetchData("/pick", setPickDropPoints);
  }, []);

  // Gender Select...
  const handleGenderSelect = (selectedOption) => {
    setFormData({ ...formData, patient_gender: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_gender: "", // Clear error on change
    }));
  };

  const genderOptions = useMemo(
    () =>
      gender
        .map((ele) => ({ label: ele.gender_name, value: ele.gender_name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [gender]
  );

  const countryOptions = useMemo(
    () =>
      country
        .map((ele) => ({ label: ele.country_name, value: ele.country_name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [country]
  );

  const patientOptions = useMemo(
    () =>
      patientlist
        .map((ele) => ({
          label: ele.patient_name,
          value: ele.patient_name,
          id: ele.unique_id,
          prn: ele.patient_id,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [patientlist]
  );

  const departmentOptions = useMemo(
    () =>
      department
        .map((ele) => ({
          label: ele.department_name,
          value: ele.department_name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [department]
  );

  const hospitalOptions = useMemo(
    () =>
      hospital
        .filter(
          (ele) =>
            ele.hospital_email &&
            ele.hospital_email.length > 0 &&
            ele.hospital_email[0].email !== ""
        )
        .map((ele) => ({ label: ele.hospital_name, value: ele.hospital_name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [hospital]
  );

  // Country_name Select...
  const handleCountrySelect = (selectedOption) => {
    setFormData({ ...formData, patient_country: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_country: "", // Clear error on change
    }));
  };

  const handlePatientSelect = (selectedOption) => {
    setPatientsel(selectedOption.value);
    setID(selectedOption.id);
  };
  const handleHospitalSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_hospital: selectedOption.value });
  };

  const noPatientDropdown = [];
  for (let i = 1; i <= 10; i++) {
    noPatientDropdown.push(i.toString());
  }
  const handleNoPatientSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_noOfPatient: selectedOption.value });
  };
  const nopatientOptions = noPatientDropdown.map((ele) => ({
    label: ele,
    value: ele,
  }));

  // Department Select...
  const handleDepartmentSelect = (selectedOption) => {
    setFormData({ ...formData, patient_department: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_department: "", // Clear error on change
    }));
  };

  // const departmentOptions = department
  //     .sort((a, b) => a.department_name.localeCompare(b.department_name))
  //     .map(ele => ({
  //         label: ele.department_name,
  //         value: ele.department_name
  //     }));

  const validateForm = () => {
    let errors = {};
    let isValid = true;
    // Regex for alphanumeric characters and hyphens only
    const hospitalIdRegex = /^[a-zA-Z0-9.-]+$/;

    // Check if a hospital is selected
    if (!formData.pickdrop_hospital) {
      errors.pickdrop_hospital = "Select Hospital";
      isValid = false;
    }
    if (formData.patient_hospital_id) {
      // Validate only if input is provided
      if (!hospitalIdRegex.test(formData.patient_hospital_id)) {
        errors.patient_hospital_id =
          "Only alphanumeric characters, hyphens, and dots are allowed.";
        isValid = false;
      }
    }
    // Check if date is provided and valid
    if (!formData.pickdrop_date) {
      errors.pickdrop_date = "Date is required";
      isValid = false;
    } else if (!moment(formData.pickdrop_date, "YYYY-MM-DD", true).isValid()) {
      errors.pickdrop_date = "Date must be in YYYY-MM-DD format";
      isValid = false;
    } else if (
      moment(formData.pickdrop_date).isBefore(moment().startOf("day"))
    ) {
      errors.pickdrop_date = "Date cannot be in the past";
      isValid = false;
    }

    // Check if 'From' point is selected
    if (!formData.pickdrop_from) {
      errors.pickdrop_from = "Select From";
      isValid = false;
    }

    // Check if 'To' point is selected
    if (!formData.pickdrop_to) {
      errors.pickdrop_to = "Select To";
      isValid = false;
    }

    // Validate driver_name
    const nameRegex = /^([A-Z][a-zA-Z0-9]*\s)*[A-Z][a-zA-Z0-9]*$/;
    if (formData.driver_name) {
      if (!nameRegex.test(formData.driver_name)) {
        errors.driver_name =
          "Each word should start with a capital letter, and only letters and numbers are allowed";
        isValid = false;
      } else if (formData.driver_name.length >= 40) {
        errors.driver_name = "Name should be less than 40 characters";
        isValid = false;
      }
    }

    // Regular expression to match a valid mobile number with an optional country code
    const mobileRegex = /^\+?[0-9]*$/;
    if (formData.driver_mobile) {
      // Check if the mobile number contains only valid characters (numbers and an optional +)
      if (!mobileRegex.test(formData.driver_mobile)) {
        errors.driver_mobile =
          "The mobile number can only contain numbers and an optional + for the country code";
        isValid = false;
      }

      // Ensure the number starts with + for country code
      if (formData.driver_mobile.charAt(0) !== "+") {
        errors.driver_mobile =
          "The mobile number must start with a country code (e.g., +1, +44)";
        isValid = false;
      }

      // Check for length restrictions (max 20 characters)
      if (formData.driver_mobile.length >= 20) {
        errors.driver_mobile =
          "The mobile number should be less than 20 digits including the country code";
        isValid = false;
      }
    }
    setErrors(errors);
    return isValid;
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (patientSel) {
      if (validateForm()) {
        onHandleSubmit(formData);
      } else {
        console.error(
          "Form submission failed. Please fill in all required fields."
        );
      }
    } else {
      swal("Oops", "Please Select Paient first!", "error");
    }
  };

  const putData = async (url, obj) => {
    try {
      const formData = new FormData();

      for (const key in obj) {
        if (key === "pickdrop_date" || key === "patient_dob") {
          formData.append(key, obj[key]);
        } else if (key === "upload_ticket") {
          if (Array.isArray(obj[key])) {
            obj[key].forEach((item) => {
              if (item instanceof File) {
                // 🟢 naya file
                formData.append("upload_ticket", item);
              } else {
                // 🟢 purana object → stringified JSON
                formData.append("upload_ticket", JSON.stringify(item));
              }
            });
          }
        } else if (Array.isArray(obj[key]) || typeof obj[key] === "object") {
          formData.append(key, JSON.stringify(obj[key]));
        } else {
          formData.append(key, obj[key]);
        }
      }

      const response = await http.put(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        setUpdated(true);
      } else {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      setAlert({
        visible: true,
        message: ex.response?.data?.message || "An error occurred",
        type: "error",
      });
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patientSel) {
      swal("Oops", "Please Select Patient first!", "error");
      return;
    }

    if (!validateForm()) {
      swal("Oops", "Please fix the errors in the form", "error");
      return;
    }

    const newFormData = {
      ...formData,
    };

    if (selectedDate && !moment(selectedDate).isSame(formData.pickdrop_date)) {
      newFormData.pickdrop_date = selectedDate._d;
    }

    // Handle file selection: input field should have `name="upload_ticket"` and accept only a single file
    const fileInput = document.querySelector('input[name="upload_ticket"]');
    if (fileInput?.files?.length) {
      newFormData.upload_ticket = fileInput.files[0];
    }

    putData(`/pickdrop/${unique_id}`, newFormData);
  };

  const handlePickDropFromPointsSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_from: selectedOption.value });
  };
  const pickDropFromOptions = pickDropPoints.map((ele) => ({
    label: ele.points,
    value: ele.points,
  }));

  const handlePickDropToPointsSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_to: selectedOption.value });
  };
  const pickDropToOptions = pickDropPoints.map((ele) => ({
    label: ele.points,
    value: ele.points,
  }));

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
      color: "#333",
    }),
  };

  const config = useMemo(
    () => ({
      readonly: false, // all options from https://xdsoft.net/jodit/docs/
      height: 400, // Set the height for the editor
      toolbarSticky: false, // Optional: to control toolbar behavior
      statusbar: false, // Disable the status bar directly via config
      placeholder: "",
      enter: "DIV",
    }),
    []
  );
  const inputStyles = {
    width: "100%",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none", // Ensures consistent appearance on iOS Safari
    maxWidth: "100%",
  };
  return (
    // <!-- Row 2 -->
    <>
      <div className="collapse" id="edit-pickdrop">
        <div className="row">
          <div className="col-12">
            <div className="card mb-4">
              <div className="card-body">
                <div className="row">
                  <div className="col-5 mb-3">
                    <h3>Patient Name</h3>
                  </div>
                  <div className="col-5 mb-3">
                    <Select
                      styles={customStyles1}
                      options={patientOptions}
                      value={patientOptions.find(
                        (option) => option.value === patientSel
                      )}
                      onChange={handlePatientSelect}
                      menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      menuPosition="fixed"
                      isDisabled // Dropdown ko fixed position pe render karne ke liye
                    />
                  </div>
                  <div className="col-2">
                    <button
                      type="button"
                      className="close"
                      aria-label="Close"
                      data-target="#edit-pickdrop"
                      data-toggle="collapse"
                      aria-expanded="true"
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                </div>
                <div className="separator mb-3"></div>
                <h5 className="py-0 d-inline-block">Personal Profile</h5>
                <a
                  href="#"
                  data-toggle="collapse"
                  data-target="#p-profile"
                  aria-expanded="false"
                  aria-controls="p-profile"
                  className="float-right rotate-chevron btn btn-view"
                >
                  <i className="fal fa-chevron-down"></i>
                </a>
                <hr />
                <div id="p-profile" className="collapse">
                  <div className="row">
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-id-card mr-1"></i> Patient ID
                      </p>
                    </div>
                    <div className="col-sm-5">
                      <input
                        type="text"
                        className="form-control"
                        name="patient_id"
                        value={formData.patient_id}
                        onChange={handleChange}
                        disabled
                      />
                      {/* {errorMsg.patient_name && <span className="text-danger">{errorMsg.patient_name}</span>} */}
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
                        onChange={handleChange}
                        disabled
                      />
                      {/* {errorMsg.patient_name && <span className="text-danger">{errorMsg.patient_name}</span>} */}
                    </div>
                  </div>
                  <hr />
                  <div className="row">
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-phone-square-alt mr-1"></i> Patient
                        Phone Number
                      </p>
                    </div>
                    <div className="col-sm-5">
                      <div className="input-group">
                        {/* <div className="input-group-prepend">
                                                <Select
                                                    options={codeOptions}
                                                    value={codeOptions.find(option => option.value === formData.mobileCode)}
                                                    onChange={handleCodeSelect}
                                                    isDisabled
                                                />
                                            </div> */}
                        <input
                          type="text"
                          className="form-control"
                          name="patient_mobile"
                          value={formData.patient_mobile}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
                      {/* {errorMsg.patient_mobile && <span className="text-danger">{errorMsg.patient_mobile}</span>} */}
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
                        options={genderOptions}
                        value={
                          genderOptions.find(
                            (option) => option.value === formData.patient_gender
                          ) || ""
                        }
                        onChange={handleGenderSelect}
                        isDisabled
                      />
                      {/* {errorMsg.patient_gender && <span className="text-danger">{errorMsg.patient_gender}</span>} */}
                    </div>
                  </div>
                  <hr />
                  <div className="row">
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-user-headset mr-1"></i> Height &
                        Weight
                      </p>
                    </div>
                    <div className="col-sm-3 col-6">
                      <label htmlFor="">Height</label>
                      <div
                        className="input-group"
                        style={{ backgroundColor: "#f2f2f2" }}
                      >
                        <input
                          type="text"
                          className="form-control"
                          name="patient_height"
                          value={formData.patient_height}
                          onChange={handleChange}
                          disabled
                          style={{ backgroundColor: "#f2f2f2" }}
                        />
                        <div className="input-group-append">
                          <span className="input-group-text">cm</span>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-2 col-6">
                      <label htmlFor="">Weight</label>
                      <div
                        className="input-group"
                        style={{ backgroundColor: "#f2f2f2" }}
                      >
                        <input
                          type="text"
                          className="form-control"
                          name="patient_weight"
                          value={formData.patient_weight}
                          onChange={handleChange}
                          disabled
                          style={{ backgroundColor: "#f2f2f2" }}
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
                        <i className="icon-Age-B mr-1"></i> Age
                      </p>
                    </div>
                    <div className="col-sm-3 col-6">
                      <label htmlFor="">Year</label>
                      <input
                        type="number"
                        className="form-control"
                        name="patient_age"
                        value={formData.patient_age}
                        onChange={handleChange}
                        disabled
                      />
                      {/* {errorMsg.patient_age && <span className="text-danger">{errorMsg.patient_age}</span>} */}
                    </div>
                    <div className="col-sm-2 col-6">
                      <label htmlFor="">Month</label>
                      <input
                        type="number"
                        className="form-control"
                        name="patient_month"
                        value={formData.patient_month}
                        onChange={handleChange}
                        disabled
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
                        disabled
                      />
                      {/* {errorMsg.patient_dob && <span className="text-danger">{errorMsg.patient_dob}</span>} */}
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
                        options={countryOptions}
                        value={countryOptions.find(
                          (option) => option.value === formData.patient_country
                        )}
                        onChange={handleCountrySelect}
                        isDisabled
                      />
                      {/* {errorMsg.patient_country && <span className="text-danger">{errorMsg.patient_country}</span>} */}
                    </div>
                  </div>
                  <hr />
                  <div className="row">
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-user-check mr-1"></i> Contact
                        Person Name
                      </p>
                    </div>
                    <div className="col-sm-5 mb-1">
                      <input
                        className="form-control"
                        name="contact_person_name"
                        value={formData.contact_person_name}
                        onChange={handleChange}
                        disabled
                      />
                      {/* {errorMsg.contact_person_name && <span className="text-danger">{errorMsg.contact_person_name}</span>} */}
                    </div>
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-phone-volume mr-1"></i> Contact
                        Person Number
                      </p>
                    </div>
                    <div className="col-sm-5 mt-1">
                      <div className="input-group">
                        {/* <div className="input-group-prepend">
                                                <Select
                                                    options={code1Options}
                                                    value={code1Options.find(option => option.value === formData.contactCode)}
                                                    onChange={handleCode1Select}
                                                    isDisabled
                                                />
                                            </div> */}
                        <input
                          type="text"
                          className="form-control"
                          name="contact_person_mobile"
                          value={formData.contact_person_mobile}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
                      {/* {errorMsg.contact_person_mobile && <span className="text-danger">{errorMsg.contact_person_mobile}</span>} */}
                    </div>
                  </div>
                  <hr />
                  <div className="row">
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-hospital-symbol mr-1"></i>{" "}
                        Department
                      </p>
                    </div>
                    <div className="col-sm-5">
                      <Select
                        options={departmentOptions}
                        value={departmentOptions.find(
                          (option) =>
                            option.value === formData.patient_department
                        )}
                        onChange={handleDepartmentSelect}
                        isDisabled
                      />
                      {/* {errorMsg.patient_department && <span className="text-danger">{errorMsg.patient_department}</span>} */}
                    </div>
                  </div>
                  <hr />
                </div>

                <div className="row">
                  <div className="col-sm-5">
                    <p className="mb-0">
                      <i className="far fa-hospital mr-1"></i> Patient Hospital
                      ID
                    </p>
                  </div>
                  <div className="col-sm-5">
                    <input
                      type="text"
                      className="form-control"
                      value={formData.patient_hospital_id}
                      onChange={(e) => {
                        setFormData((prevState) => ({
                          ...prevState,
                          patient_hospital_id: e.target.value,
                        }));
                        setErrors((prevState) => ({
                          ...prevState,
                          patient_hospital_id: "",
                        }));
                      }}
                      maxLength={20}
                    />
                    {errorMsg.patient_hospital_id && (
                      <span className="text-danger">
                        {errorMsg.patient_hospital_id}
                      </span>
                    )}
                  </div>
                </div>
                <hr />

                {/* <!-- Pick Drop Form --> */}
                <h5 className="font-weight-bold">Pick & Drop</h5>
                <hr />
                <div className="form-row">
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Hospital Name</label>
                    <Select
                      styles={customStyles1}
                      options={hospitalOptions}
                      value={hospitalOptions.find(
                        (option) => option.value === formData.pickdrop_hospital
                      )}
                      onChange={handleHospitalSelect}
                      menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                      isDisabled
                    />
                    {errorMsg.pickdrop_hospital && (
                      <span className="text-danger">
                        {errorMsg.pickdrop_hospital}
                      </span>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Date</label>
                    <Datetime
                      value={selectedDate}
                      onChange={handleDateChange}
                      dateFormat="DD-MMM-YYYY"
                      timeFormat="hh:mm A"
                      inputProps={{
                        placeholder: "Select Date and Time",
                        value: selectedDate ? formatDate(selectedDate) : "",
                      }}
                      isValidDate={(current) =>
                        current.isSameOrAfter(moment().startOf("day"))
                      }
                    />
                    {errorMsg.pickdrop_date && (
                      <div className="error">{errorMsg.pickdrop_date}</div>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Time</label>
                    <div className="input-group">
                      <input
                        className="form-control"
                        type="text"
                        value={formatTime(selectedDate)}
                        disabled
                      />
                    </div>
                  </div>
                </div>
                <hr />

                <div className="form-row">
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Pick From</label>
                    <Select
                      styles={customStyles1}
                      options={pickDropFromOptions}
                      value={pickDropFromOptions.find(
                        (option) => option.value === formData.pickdrop_from
                      )}
                      onChange={handlePickDropFromPointsSelect}
                      menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                    />
                    {errorMsg.pickdrop_from && (
                      <span className="text-danger">
                        {errorMsg.pickdrop_from}
                      </span>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Drop To</label>
                    <Select
                      styles={customStyles1}
                      options={pickDropToOptions}
                      value={pickDropToOptions.find(
                        (option) => option.value === formData.pickdrop_to
                      )}
                      onChange={handlePickDropToPointsSelect}
                      menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                    />
                    {errorMsg.pickdrop_to && (
                      <span className="text-danger">
                        {errorMsg.pickdrop_to}
                      </span>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>No Of Passenger</label>
                    <Select
                      styles={customStyles1}
                      options={nopatientOptions}
                      value={nopatientOptions.find(
                        (option) =>
                          option.value === formData.pickdrop_noOfPatient
                      )} // Ensure this correctly finds the option
                      onChange={handleNoPatientSelect}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                </div>
                <hr />

                <div className="form-row">
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Driver Name</label>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        name="driver_name"
                        value={formData.driver_name}
                        onChange={handleChange}
                      />
                    </div>
                    {errorMsg.driver_name && (
                      <span className="text-danger">
                        {errorMsg.driver_name}
                      </span>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label>Driver Mobile</label>
                    <div className="input-group">
                      <input
                        type="text"
                        placeholder="+ country code"
                        className="form-control"
                        name="driver_mobile"
                        value={formData.driver_mobile}
                        onChange={handleChange}
                      />
                    </div>
                    {errorMsg.driver_mobile && (
                      <span className="text-danger">
                        {errorMsg.driver_mobile}
                      </span>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <label htmlFor="">Upload Ticket</label>
                    <div className="custom-file d-flex align-items-center">
                      {/* <input
                        type="file"
                        accept="image/png, image/gif, image/jpeg, application/pdf"
                        name="upload_ticket"
                        onChange={(event) => {
                          setFormData({
                            ...formData,
                            upload_ticket: event.currentTarget.files[0],
                          });
                          if (
                            event.currentTarget.files &&
                            event.currentTarget.files[0]
                          ) {
                            let reader = new FileReader();
                            reader.onload = (e) => {
                              setUserPreview(e.target.result); // Set preview image URL in state
                            };
                            reader.readAsDataURL(event.currentTarget.files[0]);
                            setFile(event.currentTarget.files[0]);
                          }
                        }}
                        className="form-control"
                      /> */}
                      <input
                        type="file"
                        multiple
                        accept="image/png, image/gif, image/jpeg, application/pdf"
                        name="upload_ticket"
                        onChange={(event) => {
                          const files = Array.from(event.currentTarget.files);
                          setFormData((prev) => ({
                            ...prev,
                            upload_ticket: [
                              ...(Array.isArray(prev.upload_ticket)
                                ? prev.upload_ticket
                                : []),
                              ...files,
                            ],
                          }));
                        }}
                        className="form-control"
                      />

                      {formData.upload_ticket.length > 0 && (
                        <div className="image-container ml-2">
                          {formData.upload_ticket.map((photo, index) => {
                            const isGoogleDriveLink =
                              typeof photo.url === "string" &&
                              photo.url.includes("drive.google");
                            const link = isGoogleDriveLink
                              ? photo.url
                              : `${window.location.origin}/${
                                  photo.url || photo.url
                                }`;
                            return (
                              <a
                                key={index}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <img
                                  src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                  alt={`Uplod Ticket Document ${index + 1}`}
                                  width={40}
                                  height={40}
                                />
                                {/* <div className="mt-2">
                                  <span>{photo.filename || ""}</span>
                                </div> */}
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <hr />

                {/* Formik Form Stars:************************** */}
                <Formik
                  initialValues={{
                    attendant: formData.attendant,
                  }}
                  enableReinitialize
                  validationSchema={validationSchema}
                  onSubmit={(values) => {
                    // You can still handle form submission if needed
                    onHandleSubmit({
                      ...formData,
                      attendant: values.attendant,
                    });
                  }}
                >
                  {({ values, setFieldValue }) => {
                    // Use useEffect to update formData whenever Formik values change
                    useEffect(() => {
                      setFormData((prevState) => ({
                        ...prevState,
                        attendant: values.attendant,
                      }));
                    }, [values.attendant]);

                    return (
                      <form>
                        <FieldArray name="attendant">
                          {(arrayHelpers) => (
                            <div>
                              {values.attendant.map((ele, index) => (
                                <div className="form-row" key={index}>
                                  <div className="col-md-8 form-group">
                                    <label>Attendant {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`attendant.${index}.name`}
                                        className="form-control"
                                        onChange={(e) => {
                                          // Update Formik value on change
                                          setFieldValue(
                                            `attendant.${index}.name`,
                                            e.target.value
                                          );
                                        }}
                                      />
                                      <div className="input-group-append">
                                        <button
                                          type="button"
                                          className="btn"
                                          onClick={() =>
                                            arrayHelpers.remove(index)
                                          }
                                        >
                                          <i className="fas fa-minus"></i>
                                        </button>
                                      </div>
                                    </div>
                                    <ErrorMessage
                                      name={`attendant.${index}.name`}
                                      component="span"
                                      className="text-danger"
                                    />
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() => arrayHelpers.push({ name: "" })}
                                className="btn"
                              >
                                <i className="fas fa-plus"></i> Add Attendant
                              </button>
                            </div>
                          )}
                        </FieldArray>
                      </form>
                    );
                  }}
                </Formik>
                <hr />
                {/* Formik Form Ends:************************** */}

                <div className="form-row">
                  <div className="col-12 form-group">
                    <label>Note</label>
                    <JoditEditor
                      value={formData.pickdrop_paragraph} // Use formData state for paragraph content
                      config={config}
                      tabIndex={1} // tabIndex of textarea
                      onBlur={(newContent) =>
                        setFormData({
                          ...formData,
                          pickdrop_paragraph: newContent,
                        })
                      } // Update state on blur
                      onChange={(content) => {
                        setFormData({
                          ...formData,
                          pickdrop_paragraph: content,
                        });
                      }}
                    />
                    {/* {errorMsg.pickdrop_paragraph && <span className="text-danger">{errorMsg.pickdrop_paragraph}</span>} */}
                  </div>
                </div>

                <div className="form-row mt-3">
                  <div className="col-sm-12 col-lg-4 form-group">
                    <div className="form-check">
                      <label className="form-check-label ml-n4">
                        <strong>Opting for:</strong>
                      </label>
                      <br />
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="pickdrop_wheelchair"
                        checked={formData.pickdrop_wheelchair === "Yes"}
                        onChange={handleChange}
                      />
                      <label className="form-check-label">Wheelchair</label>
                    </div>
                  </div>
                  <div className="col-sm-12 col-lg-4 form-group">
                    <div className="form-check">
                      <label className="form-check-label ml-n4">
                        <strong>Opting for:</strong>
                      </label>
                      <br />
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="pickdrop_ambulance"
                        checked={formData.pickdrop_ambulance === "Yes"}
                        onChange={handleChange}
                      />
                      <label className="form-check-label">Ambulance</label>
                    </div>
                  </div>

                  <div className="col-sm-12 col-lg-4 form-group">
                    <div className="form-check">
                      <label className="form-check-label ml-n4">
                        <strong>Opting for:</strong>
                      </label>
                      <br />
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="pickdrop_attendant"
                        checked={formData.pickdrop_attendant === "Yes"}
                        onChange={handleChange}
                      />
                      <label className="form-check-label">Attendant</label>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="col-12 form-group">
                    {alert.visible && (
                      <div
                        className={`alert alert-${
                          alert.type === "success"
                            ? "success"
                            : alert.type === "warning"
                            ? "warning"
                            : "danger"
                        } alert-dismissible fade show mt-2`}
                        role="alert"
                      >
                        <strong className="mr-1">
                          {alert.type === "success" ? (
                            <>
                              <i className="fas fa-check-circle"></i> Success!
                            </>
                          ) : alert.type === "warning" ? (
                            <>
                              <i className="fas fa-exclamation-triangle"></i>{" "}
                              Warning!
                            </>
                          ) : (
                            <>
                              <i className="fas fa-exclamation-circle"></i>{" "}
                              Error!
                            </>
                          )}
                        </strong>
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

                <div className="form-row float-right">
                  <div className="col-sm-12">
                    <a
                      className="btn btn-primary btn-md float-right mt-1 btn-multiple-state"
                      onClick={handleSubmit}
                    >
                      Update
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Ticket Modal Starts */}
      {/* <div className="modal fade" id="ticket-view" tabIndex="-1" role="dialog" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Ticket</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                {formData && formData.upload_ticket && (
                                    <>
                                        <img
                                            src={typeof formData.upload_ticket === 'string' ? `${window.location.origin}/${formData.upload_ticket}` : URL.createObjectURL(formData.upload_ticket)}
                                            width="100%"
                                            height="400px"
                                            alt="Ticket Preview"
                                        />
                                    </>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-primary" data-dismiss="modal">Okay</button>
                        </div>
                    </div>
                </div>
            </div> */}
      {/* Upload Ticket Modal Ends */}
    </>
  );
}

export default PickDropEditCollapse;
