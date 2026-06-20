import React, { useEffect, useMemo, useState, useCallback } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { pickDropActions } from "../../store/pickDropSlice";
import Select from "react-select";
import JoditEditor from "jodit-react";
import Datetime from "react-datetime";
import moment from "moment";
import { ErrorMessage, Field, FieldArray, Formik } from "formik";
import * as yup from "yup";
import GeneratePDF from "./generatePDF";
import html2pdf from "html2pdf.js";

const validationSchema = yup.object().shape({
  attendant: yup.array().of(
    yup.object().shape({
      name: yup
        .string()
        .matches(
          /^([A-Z][a-zA-Z]*\s?)*$/,
          "Each word should start with a capital letter, and special characters are not allowed"
        ),
    })
  ),
});

function PickDropCollapse({ onHandleSubmit, decoded, company, users }) {
  // Initialize formData with default values
  const [formData, setFormData] = useState({
    patient_hospital_id: "",
    pickdrop_hospital: "",
    pickdrop_date: "",
    pickdrop_from: "",
    pickdrop_to: "",
    pickdrop_noOfPatient: "",
    pickdrop_wheelchair: "", // Change default value to false
    pickdrop_ambulance: "",
    pickdrop_attendant: "",
    driver_name: "",
    driver_mobile: "",
    attendant: [{ name: "" }],
    upload_ticket: [],
    pickdrop_from_address: "",
    pickdrop_to_address: "",
    gps_link_from: "",
    gps_link_to: "",

    // Add initial values for other fields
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
  const [isPending, setPending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userPreview, setUserPreview] = useState("");

  const [gender, setGender] = useState([]);
  const [country, setCountry] = useState([]);
  const [department, setDepartment] = useState([]);
  const [hospital, setHospital] = useState([]);
  const [patientlist, setPatientlist] = useState([]);
  const [prnSel, setPRNData] = useState("");
  const [patientSel, setPatientsel] = useState("");
  const [patientID, setID] = useState("");
  const [pickDropPoints, setPickDropPoints] = useState([]);

  const [errorMsg, setErrors] = useState({});

  const index = patientID
    ? patientlist.findIndex((ele) => ele.unique_id === patientID)
    : -1;
  const patient = index !== -1 ? patientlist[index] : null;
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
    setErrors((prevState) => ({
      ...prevState,
      pickdrop_date: "",
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files); // multiple files ko array me convert karlo
    if (files.length > 2) {
      alert("You can only upload a maximum of 2 files.");
      return;
    }

    setFormData((prevState) => ({
      ...prevState,
      upload_ticket: [...(prevState.upload_ticket || []), ...files],
    }));
  };

  const formatDate = (date) => {
    return date ? moment(date).format("DD-MMM-YYYY") : "";
  };

  const formatTime = (date) => {
    return date ? moment(date).format("hh:mm A") : "";
  };
  //************************************************************************************** */

  useEffect(() => {
    if (patient) {
      // Initialize form data with default values or values from props
      const initialFormData = {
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
        assign_to: patient.assign_to || "",
      };

      // Update form data for mobile and contact person mobile
      const updatedFormData = {
        ...initialFormData,
      };

      // Set form data with updated values
      setFormData(updatedFormData);
    }
  }, [patient]);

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

  const fetchData = async (endpoint, setState) => {
    try {
      const response = await http.get(endpoint);
      const { data } = response;
      setState(data);
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
    }
  };

  useEffect(() => {
    fetchData("/gender", setGender);
    fetchData("/country", setCountry);
    fetchData("/department", setDepartment);
    fetchData("/userData", (userData) => {
      // Once userData (assign) is available, proceed with filtering patient data
      fetchData("/patient_list", (patientData) => {
        // Filter out patients where assign_to is not an empty string (general filter)
        const filteredPatientList = patientData.patientlist.filter(
          (patient) => patient.assign_to !== ""
        );

        // Check user role and apply further filtering logic
        let finalFilteredList = [];

        if (decoded.user_role === "Medical Assistant") {
          // Filter patients based on the assign data
          finalFilteredList = filteredPatientList.filter((patient) => {
            return userData.userData.some(
              (assignEntry) =>
                assignEntry.user_email === decoded.user_email &&
                assignEntry.user_name === patient.assign_to
            );
          });
        } else if (
          [
            "Hospital Coordinator",
            "Data Manager",
            "Super Admin",
            "Admin",
          ].includes(decoded.user_role)
        ) {
          // Show both assigned and unassigned patients
          finalFilteredList = patientData.patientlist;
        }
        // Dispatch the filtered list to the store
        setPatientlist(finalFilteredList);
      });
    });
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

  const prnOptions = useMemo(
    () =>
      patientlist
        .sort((a, b) => a.patient_id.localeCompare(b.patient_id))
        .map((ele) => ({
          label: ele.patient_id,
          value: ele.patient_id,
          id: ele.unique_id,
          name: ele.patient_name,
        })),
    [patientlist]
  );

  // Country_name Select...
  const handleCountrySelect = (selectedOption) => {
    setFormData({ ...formData, patient_country: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      patient_country: "", // Clear error on change
    }));
  };

  //handle patient select by id and name starts********************************************************
  const handlePatientSelect = (selectedOption) => {
    const selectedPatient = patientlist.find(
      (ele) => ele.patient_name === selectedOption.value
    );
    if (selectedPatient) {
      setPRNData(selectedPatient.patient_id);
      setPatientsel(selectedPatient.patient_name);
      setID(selectedPatient.unique_id);
    }
  };
  const handlePrnSelect = (selectedOption) => {
    const selectedPatient = patientlist.find(
      (ele) => ele.patient_id === selectedOption.value
    );
    if (selectedPatient) {
      setPRNData(selectedPatient.patient_id);
      setPatientsel(selectedPatient.patient_name);
      setID(selectedPatient.unique_id);
    }
  };

  //handle patient select by id and name ends********************************************************

  const handleHospitalSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_hospital: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      pickdrop_hospital: "", // Clear error on change
    }));
  };

  const noPatientDropdown = [];
  for (let i = 1; i <= 10; i++) {
    noPatientDropdown.push(i);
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

  const handlePickDropFromPointsSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_from: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      pickdrop_from: "", // Clear error on change
    }));
  };
  const pickDropFromOptions = pickDropPoints
    .sort((a, b) => a.points.localeCompare(b.points))
    .map((ele) => ({
      label: ele.points,
      value: ele.points,
    }));

  const handlePickDropToPointsSelect = (selectedOption) => {
    setFormData({ ...formData, pickdrop_to: selectedOption.value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      pickdrop_to: "", // Clear error on change
    }));
  };
  const pickDropToOptions = pickDropPoints
    .sort((a, b) => a.points.localeCompare(b.points))
    .map((ele) => ({
      label: ele.points,
      value: ele.points,
    }));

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
      } else if (formData.driver_name.length > 40) {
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
      if (formData.driver_mobile.length > 20) {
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

  const postData = async (url, obj) => {
    try {
      const formData = new FormData();

      for (const key in obj) {
        if (
          (key === "driver_name" ||
            key === "driver_mobile" ||
            key === "upload_ticket") &&
          !obj[key]
        ) {
          continue;
        }

        if (key === "pickdrop_date" || key === "patient_dob") {
          formData.append(key, obj[key]);
        } else if (Array.isArray(obj[key]) && key !== "upload_ticket") {
          formData.append(key, JSON.stringify(obj[key]));
        } else if (key === "upload_ticket") {
          obj[key].forEach((file) => {
            formData.append("upload_ticket", file); // ✅ multiple files append
          });
        } else {
          formData.append(key, obj[key]);
        }
      }

      const response = await http.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200) {
        dispatch(pickDropActions.addPickDrop(obj));
        window.location.reload();
      } else {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      swal(
        "Oops",
        ex.response?.data?.message || "Something went wrong!",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fndUser = users.find((ele) => ele.user_name === formData.assign_to);
    if (patientSel) {
      if (validateForm()) {
        setLoading(true);
        setPending(true);
        formData.pickdrop_date = selectedDate._d;
        // const file = document.querySelector('input[type="file"]').files[0]; // Get the file from the input

        // Ensure the backend API endpoint is correct and accessible
        const selectedCompany = company[0];
        const rowData = {
          ...formData,
          // Company details
          assistant_mobile: fndUser ? fndUser.user_mobile : null,
          company_contact: selectedCompany?.company_contact || null,
          company_whatsapp:
            selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
          company_whatsapps: selectedCompany?.company_whatsapp || null,
          company_address: selectedCompany?.company_address || null,
          company_website: selectedCompany?.company_website || null,
          company_email: selectedCompany?.company_email?.[0]?.email || null,
          company_name: selectedCompany?.company_name || null,
        };

        // Generate PDF from HTML content
        const pdfContent = await GeneratePDF(rowData); // Ensure this returns valid HTML string
        const pdfOptions = {
          margin: [0, 0, 0, 0],
          filename: `${rowData.patient_id}-pickdrop.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "px", format: [1250, 842], orientation: "portrait" },
        };

        const pdfBlob = await html2pdf()
          .set(pdfOptions)
          .from(pdfContent)
          .outputPdf("blob");

        // Send the PDF blob to the backend
        const pdfFormData = new FormData();
        pdfFormData.append("moduleName", "Pick & Drop");
        pdfFormData.append("patientId", rowData.patient_id);
        pdfFormData.append("patientName", rowData.patient_name);
        pdfFormData.append("patientDepartment", rowData.patient_department);
        pdfFormData.append("patientCountry", rowData.patient_country);
        pdfFormData.append("hospitalName", rowData.pickdrop_hospital);
        pdfFormData.append(
          "pdf",
          pdfBlob,
          `${rowData.patient_id}-pickdrop.pdf`
        );

        // Error handling for PDF saving
        try {
          await http.post("/save_pdf", pdfFormData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        } catch (savePdfError) {
          console.error("Error uploading PDF to backend:", savePdfError);
          swal("Oops", "Error uploading PDF to backend", "error");
          return;
        }
        postData("/pickdrop", rowData); // Pass the file to postData
      } else {
        console.log("Please fix the errors in the form");
        // swal("Oops", "Please fix the errors in the form", "error");
      }
    } else {
      swal("Oops", "Please Select Patient first!", "error");
    }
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
      <div className="collapse" id="pickdrop">
        <div className="row">
          <div className="col-12">
            <div className="card mb-4">
              <div className="card-body">
                <div className="row align-items-center">
                  <div className="col-10 col-lg-2 mb-3">
                    <h3>Patient Name</h3>
                  </div>
                  <div
                    className="col-2 d-lg-none mb-3 text-right"
                    style={{ marginBottom: "40px" }}
                  >
                    <button
                      type="button"
                      className="close"
                      aria-label="Close"
                      data-target="#pickdrop"
                      data-toggle="collapse"
                      aria-expanded="true"
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                  <div className="col-12 col-lg-3 mb-3">
                    <Select
                      styles={customStyles1}
                      options={prnOptions}
                      value={
                        prnSel
                          ? prnOptions.find((option) => option.value === prnSel)
                          : null
                      }
                      onChange={handlePrnSelect}
                      menuPortalTarget={document.body} // Render dropdown inside the body
                      menuPosition="fixed" // Keep dropdown in fixed position
                      placeholder="Select By Patient Id..."
                    />
                  </div>
                  <div className="col-12 col-lg-5 mb-3">
                    <Select
                      styles={customStyles1}
                      options={patientOptions}
                      value={
                        patientSel
                          ? patientOptions.find(
                              (option) => option.value === patientSel
                            )
                          : null
                      }
                      onChange={handlePatientSelect}
                      menuPortalTarget={document.body} // Render dropdown inside the body
                      menuPosition="fixed" // Keep dropdown in fixed position
                      placeholder="Select By Patient Name..."
                    />
                  </div>
                  <div
                    className="col-lg-2 d-none d-lg-block text-right"
                    style={{ marginBottom: "60px" }}
                  >
                    <button
                      type="button"
                      className="close"
                      aria-label="Close"
                      data-target="#pickdrop"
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
                      value={formData.patient_hospital_id || ""}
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
                        readOnly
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
                      )}
                      onChange={handleNoPatientSelect}
                      menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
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
                        maxLength={40}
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
                        placeholder=""
                        className="form-control"
                        name="driver_mobile"
                        value={formData.driver_mobile}
                        onChange={handleChange}
                        maxLength={20}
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
                      <input
                        type="file"
                        accept="image/png, image/gif, image/jpeg, application/pdf"
                        name="upload_ticket"
                        multiple
                        onChange={handleFileChange}
                        className="form-control"
                      />
                      {/* <a
                                                href="#"
                                                data-toggle="modal"
                                                data-target="#ticket-view"
                                                className="btn btn-view doc-view float-right"
                                                style={{
                                                    width: '48px',
                                                    height: '38px',
                                                    lineHeight: '37px',
                                                    backgroundSize: 'cover',
                                                    borderRadius: '0px',
                                                    backgroundImage: 'url(docs/visa.jpg)',
                                                }}
                                            >
                                                <i className="fad fa-eye"></i>
                                            </a> */}
                    </div>
                  </div>
                </div>
                <hr />

                {/* Formik Form Stars:************************** */}
                <Formik
                  initialValues={{
                    attendant: formData.attendant,
                  }}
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

                <div className="form-row float-right">
                  <div className="col-sm-12">
                    <button
                      className="btn btn-primary btn-sm float-right mt-1 btn-multiple-state"
                      onClick={handleSubmit}
                      disabled={isPending}
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        "Send Pick & Drop"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Ticket Modal Starts */}
      <div
        className="modal fade"
        id="ticket-view"
        tabIndex="-1"
        role="dialog"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Ticket</h5>
              <button
                type="button"
                className="close"
                data-dismiss="modal"
                aria-label="Close"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>
            <div className="modal-body">
              <div>
                {file ? (
                  file.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Ticket Preview"
                      className="img-fluid form-control h-a"
                      style={{ height: "auto", width: "100%" }}
                    />
                  ) : (
                    <embed
                      src={URL.createObjectURL(file)}
                      type="application/pdf"
                      width="100%"
                      height="400px"
                    />
                  )
                ) : (
                  <p>No file selected</p>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-primary"
                data-dismiss="modal"
              >
                Okay
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Upload Ticket Modal Ends */}
    </>
  );
}

export default PickDropCollapse;
