import React, { useEffect, useMemo, useState, useCallback } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { invitationActions } from "../../store/invitationSlice";
import Select from "react-select";
import { Formik, Field, FieldArray, ErrorMessage } from "formik";
import Datetime from "react-datetime";
import moment from "moment";
import JoditEditor from "jodit-react";
import GeneratePDF from "./generatePDF";
import html2pdf from "html2pdf.js";
import pdfIcon from "../../assets/pdfImg/pdfIcon.png";
import imgIcon from "../../assets/pdfImg/imgIcon.png";

function InvitationCollapse({
  onHandleSubmit,
  embassyNearIndia,
  lengthOfStay,
  invitation,
  relation,
  doctor,
  decoded,
  setUpdate,
  company,
}) {
  // Initialize formData with default values
  const [formData, setFormData] = useState({
    invetition_attendant: [
      { attendant: "", relation: "Relative", docs: [], passportNo: "" },
    ],
    invetition_hospital: "",
    patient_hospital_id: "",
    invetition_date: "",
    doctor_name: "",
    invitationFor: "",
    invetition_paragraph: "",
    unique_id: "",
    patient_id: "",
    patient_name: "",
    patient_mobile: "",
    patient_email: "",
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
    lengthofstay: "",
    embassy: "",
    patient_address: "",
    patient_passport_number: "",
    patient_passport_photo: [],
    patient_visa_number: "",
    patient_visa_photo: [],
  });
  const [isPending, setPending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDoctorAvailable, setIsDoctorAvailable] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [gender, setGender] = useState([]);
  const [country, setCountry] = useState([]);
  const [department, setDepartment] = useState([]);
  const [hospital, setHospital] = useState([]);
  const [patientlist, setPatientlist] = useState([]);
  const [patientSel, setPatientsel] = useState("");
  const [prnSel, setPRNData] = useState("");
  const [patientID, setID] = useState("");
  const [errorMsg, setErrors] = useState({});
  const index = patientID
    ? patientlist.findIndex((ele) => ele.unique_id === patientID)
    : -1;
  const patient = index !== -1 ? patientlist[index] : null;
  const dispatch = useDispatch();
  const [passportCheck, setPassportCheck] = useState("No");
  const [visaCheck, setVisaCheck] = useState("No");
  const [passportPhotoChanged, setPassportPhotoChanged] = useState(false);
  const [visaPhotoChanged, setVisaPhotoChanged] = useState(false);

  useEffect(() => {
    if (patient) {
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
        patient_age: patient.patient_age || "",
        patient_month: patient.patient_month || "",
        patient_height: patient.patient_height || "",
        patient_weight: patient.patient_weight || "",
        assign_to: patient.assign_to || "",
        patient_email: patient.patient_email || "",
        patient_address: patient.patient_address || "",
        embassy: patient.embassy || "",
        lengthofstay: patient.lengthofstay || "",
        patient_passport_number: patient.patient_passport_number || "",
        patient_passport_photo: patient.patient_passport_photo || [],
        patient_visa_number: patient.patient_visa_number || "",
        patient_visa_photo: patient.patient_visa_photo || [],
      };

      setFormData(initialFormData);

      if (
        !patient.patient_passport_number &&
        (patient.patient_passport_photo?.length === 0 ||
          !patient.patient_passport_photo)
      ) {
        setPassportCheck("No");
      } else {
        setPassportCheck("Yes");
      }

      if (
        !patient.patient_visa_number &&
        (patient.patient_visa_photo?.length === 0 ||
          !patient.patient_visa_photo)
      ) {
        setVisaCheck("No");
      } else {
        setVisaCheck("Yes");
      }
    }
  }, [patient]);

  // pdf handling starts*********************
  const isPdf = (type) => {
    return type === "application/pdf";
  };

  const config = useMemo(
    () => ({
      readonly: false,
      height: 400,
      toolbarSticky: false,
      statusbar: false,
      placeholder: "",
      enter: "DIV",
    }),
    []
  );

  const handleFileChange = (e) => {
    const { name, files } = e.target;

    if (files.length > 2) {
      alert("You can only upload a maximum of 2 files.");
      return;
    }

    const selectedFiles = Array.from(files);

    setFormData((prevState) => ({
      ...prevState,
      [name]: selectedFiles,
    }));

    if (name === "patient_passport_photo") {
      setPassportPhotoChanged(true);
    }
    if (name === "patient_visa_photo") {
      setVisaPhotoChanged(true);
    }
  };

  const handlePassportChange = (event) => {
    setPassportCheck(event.target.value);
    // Clear passport data when switching to "No"
    if (event.target.value === "No") {
      setFormData((prevState) => ({
        ...prevState,
        patient_passport_photo: [],
        patient_passport_number: "",
      }));
    }
  };
  const handleVisaChange = (event) => {
    setVisaCheck(event.target.value);
    // Clear passport data when switching to "No"
    if (event.target.value === "No") {
      setFormData((prevState) => ({
        ...prevState,
        patient_visa_photo: [],
        patient_visa_number: "",
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  const fetchData = async (url, setter) => {
    try {
      const { data } = await http.get(url);
      setter(data);
    } catch (error) {
      console.error(`Error fetching data from ${url}:`, error);
    }
  };

  useEffect(() => {
    fetchData("/gender", setGender);
    fetchData("/country", setCountry);
    fetchData("/department", setDepartment);
    fetchData("/userData", (userData) => {
      fetchData("/patient_list", (patientData) => {
        const filteredPatientList = patientData.patientlist.filter(
          (patient) => patient.assign_to !== ""
        );
        let finalFilteredList = [];

        if (decoded.user_role === "Medical Assistant") {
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
          finalFilteredList = patientData.patientlist;
        }
        setPatientlist(finalFilteredList);
      });
    });
    fetchData("/hospital", setHospital);
  }, []);

  // Starts:-
  // Memoized Options
  const relationOptions = useMemo(
    () =>
      relation
        .sort((a, b) => a.relation_name.localeCompare(b.relation_name))
        .map((ele) => ({
          label: ele.relation_name,
          value: ele.relation_name,
        })),
    [relation]
  );

  const genderOptions = useMemo(
    () =>
      gender
        .sort((a, b) => a.gender_name.localeCompare(b.gender_name))
        .map((ele) => ({
          label: ele.gender_name,
          value: ele.gender_name,
        })),
    [gender]
  );

  const lengthOfStayOptions = useMemo(
    () =>
      lengthOfStay
        .sort((a, b) => a.lengthOfStay.localeCompare(b.lengthOfStay))
        .map((ele) => ({
          label: ele.lengthOfStay,
          value: ele.lengthOfStay,
        })),
    [lengthOfStay]
  );

  const embassyOptions = useMemo(
    () =>
      embassyNearIndia
        .sort((a, b) => a.embassy.localeCompare(b.embassy))
        .map((ele) => ({
          label: ele.embassy,
          value: ele.embassy,
        })),
    [embassyNearIndia]
  );

  const doctorOptions = useMemo(
    () =>
      doctor
        .sort((a, b) => a.doctor_name.localeCompare(b.doctor_name))
        .map((ele) => ({
          label: `Dr. ${ele.doctor_name}`,
          value: ele.doctor_name,
        })),
    [doctor]
  );

  const invitationForOptions = useMemo(
    () =>
      invitation
        .sort((a, b) => a.localeCompare(b))
        .map((ele) => ({
          label: ele,
          value: ele,
        })),
    [invitation]
  );

  const countryOptions = useMemo(
    () =>
      country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map((ele) => ({
          label: ele.country_name,
          value: ele.country_name,
        })),
    [country]
  );

  const patientOptions = useMemo(
    () =>
      patientlist
        .sort((a, b) => a.patient_name.localeCompare(b.patient_name))
        .map((ele) => ({
          label: ele.patient_name,
          value: ele.patient_name,
          id: ele.unique_id,
          prn: ele.patient_id,
        })),
    [patientlist]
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

  const hospitalOptions = useMemo(
    () =>
      hospital
        .filter((ele) => ele.hospital_email?.[0]?.email)
        .sort((a, b) => a.hospital_name.localeCompare(b.hospital_name))
        .map((ele) => ({
          label: ele.hospital_name,
          value: ele.hospital_name,
        })),
    [hospital]
  );

  const departmentOptions = useMemo(
    () =>
      department
        .sort((a, b) => a.department_name.localeCompare(b.department_name))
        .map((ele) => ({
          label: ele.department_name,
          value: ele.department_name,
        })),
    [department]
  );

  // Memoized Handlers
  const handleGenderSelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, patient_gender: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, patient_gender: "" }));
  }, []);

  const handleDoctorSelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, doctor_name: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, doctor_name: "" }));
  }, []);

  const handleInvitationForSelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, invitationFor: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, invitationFor: "" }));
  }, []);

  const handleCountrySelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, patient_country: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, patient_country: "" }));
  }, []);

  const handleEmbassySelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, embassy: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, embassy: "" }));
  }, []);

  const handleLengthOfStaySelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, lengthofstay: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, lengthofstay: "" }));
  }, []);

  const handlePatientSelect = useCallback(
    (selectedOption) => {
      const selectedPatient = patientlist.find(
        (ele) => ele.patient_name === selectedOption.value
      );
      if (selectedPatient) {
        setPRNData(selectedPatient.patient_id);
        setPatientsel(selectedPatient.patient_name);
        setID(selectedPatient.unique_id);
      }
    },
    [patientlist]
  );

  const handlePrnSelect = useCallback(
    (selectedOption) => {
      const selectedPatient = patientlist.find(
        (ele) => ele.patient_id === selectedOption.value
      );
      if (selectedPatient) {
        setPRNData(selectedPatient.patient_id);
        setPatientsel(selectedPatient.patient_name);
        setID(selectedPatient.unique_id);
      }
    },
    [patientlist]
  );

  const handleDepartmentSelect = useCallback((selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      patient_department: selectedOption.value,
    }));
    setErrors((prevErrors) => ({ ...prevErrors, patient_department: "" }));
  }, []);
  //Ends:-

  const putData = async (url, obj) => {
    try {
      const formDataToSend = new FormData();
      Object.entries(obj).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((file) => {
            formDataToSend.append(key, file);
          });
        } else {
          formDataToSend.append(key, value);
        }
      });
      await http.put(url, formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    } catch (ex) {
      swal("Oops", "An error occurred", "error");
    } finally {
      setLoading(false);
      setPending(false);
    }
  };

  const postData = async (url, obj, showSwal = false) => {
    try {
      const response = await http.post(url, obj);
      if (response && response.status === 200) {
        if (showSwal) {
          // swal("Success!", response.data.message, "success");
        }
        dispatch(invitationActions.addInvitation(obj));
        window.location.reload();
      } else {
        console.error("Unexpected response format:", response);
        // swal("Oops", response?.data?.message || "Unknown error", "error");
      }
    } catch (ex) {
      console.error("API error:", ex);
      // swal("Oops", ex.response?.data?.message || "Network error", "error");
    } finally {
      setLoading(false);
      setPending(false);
    }
  };

  const handleDateChange = (date) => {
    if (date && moment(date).isValid()) {
      if (moment(date).isBefore(moment().startOf("day"))) {
        setSelectedDate(null);
      } else {
        setSelectedDate(date);
      }
    }
    setErrors((prevErrors) => ({
      ...prevErrors,
      invetition_date: "",
    }));
  };

  const formatDate = (date) => {
    return date ? moment(date).format("DD-MMM-YYYY") : "";
  };

  const formatTime = (date) => {
    return date ? moment(date).format("hh:mm A") : "";
  };

  const isValid = (error) => {
    let keys = Object.keys(error);
    let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
    return count === 0;
  };

  const validateAll = () => {
    let errors = {};
    errors.invetition_hospital = handleHospital(formData);
    errors.patient_hospital_id = handleID(formData);

    // Validate passport if "Yes" is selected
    if (passportCheck === "Yes") {
      if (formData.patient_passport_photo.length === 0) {
        errors.patient_passport_photo = "Passport photo is required";
      }
      if (!formData.patient_passport_number) {
        errors.patient_passport_number = "Passport number is required";
      }
    }

    // Validate visa if "Yes" is selected
    if (visaCheck === "Yes") {
      if (formData.patient_visa_photo.length === 0) {
        errors.patient_visa_photo = "Visa photo is required";
      }
      if (!formData.patient_visa_number) {
        errors.patient_visa_number = "Visa number is required";
      }
    }

    setErrors(errors);
    return errors;
  };

  const handleDate = (formData) => {
    if (!formData.invetition_date) {
      return "Date is Required";
    }
    return "";
  };

  const handleID = (formData) => {
    const hospitalIdRegex = /^[a-zA-Z0-9.-]+$/;
    if (
      formData.patient_hospital_id &&
      !hospitalIdRegex.test(formData.patient_hospital_id)
    ) {
      return "Only alphanumeric characters, hyphens, and dots are allowed.";
    }
    return "";
  };

  const handleHospital = (formData) =>
    !formData.invetition_hospital ? "Select Hospital" : "";

  const handleFocusValidation = (e) => {
    const { name, value } = e.target;
    let error = "";

    if (name === "doctor_date") {
      error = handleDate({ invetition_date: value });
      setErrors((prev) => ({ ...prev, doctor_date: error }));
    } else if (name === "hospital_name") {
      error = handleHospital({ invetition_hospital: value });
      setErrors((prev) => ({ ...prev, invetition_hospital: error }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patientSel) {
      swal("Oops", "Please Select Patient first!", "error");
      return;
    }

    const errors = validateAll();
    if (!isValid(errors)) {
      console.log("Validation errors:", errors);
      return;
    }

    setLoading(true);
    setPending(true);

    const updatedFormData = {
      ...formData,
      invetition_date: selectedDate ? selectedDate._d : null,
    };

    const formDataToSend = new FormData();

    // // Only append passport photo if passport check is "Yes" and files are selected
    // if (passportCheck === 'Yes' && updatedFormData.patient_passport_photo && updatedFormData.patient_passport_photo.length > 0) {
    //     updatedFormData.patient_passport_photo.forEach(file => {
    //         formDataToSend.append('patient_passport_photo', file);
    //     });
    // }

    // // Only append visa photo if visa check is "Yes" and files are selected
    // if (visaCheck === 'Yes' && updatedFormData.patient_visa_photo && updatedFormData.patient_visa_photo.length > 0) {
    //     updatedFormData.patient_visa_photo.forEach(file => {
    //         formDataToSend.append('patient_visa_photo', file);
    //     });
    // }

    // Handle passport photo: New file or existing object
    if (passportCheck === "Yes") {
      if (
        Array.isArray(updatedFormData.patient_passport_photo) &&
        updatedFormData.patient_passport_photo.length > 0
      ) {
        updatedFormData.patient_passport_photo.forEach((file) => {
          if (file instanceof File) {
            formDataToSend.append("patient_passport_photo", file);
          } else {
            formDataToSend.append(
              "patient_passport_photo",
              JSON.stringify(file)
            );
          }
        });
      }
    }

    // Handle visa photo: New file or existing object
    if (visaCheck === "Yes") {
      if (
        Array.isArray(updatedFormData.patient_visa_photo) &&
        updatedFormData.patient_visa_photo.length > 0
      ) {
        updatedFormData.patient_visa_photo.forEach((file) => {
          if (file instanceof File) {
            formDataToSend.append("patient_visa_photo", file);
          } else {
            formDataToSend.append("patient_visa_photo", JSON.stringify(file));
          }
        });
      }
    }

    // Append all other fields
    formDataToSend.append(
      "invetition_hospital",
      updatedFormData.invetition_hospital
    );
    formDataToSend.append(
      "patient_hospital_id",
      updatedFormData.patient_hospital_id || ""
    );
    formDataToSend.append("invetition_date", updatedFormData.invetition_date);
    formDataToSend.append("unique_id", updatedFormData.unique_id);
    formDataToSend.append("patient_id", updatedFormData.patient_id);
    formDataToSend.append("patient_name", updatedFormData.patient_name);
    formDataToSend.append("patient_mobile", updatedFormData.patient_mobile);
    formDataToSend.append("patient_email", updatedFormData.patient_email);
    formDataToSend.append("patient_gender", updatedFormData.patient_gender);
    formDataToSend.append("patient_age", updatedFormData.patient_age);
    formDataToSend.append("patient_month", updatedFormData.patient_month);
    formDataToSend.append("patient_dob", updatedFormData.patient_dob);
    formDataToSend.append("patient_country", updatedFormData.patient_country);
    formDataToSend.append(
      "contact_person_mobile",
      updatedFormData.contact_person_mobile
    );
    formDataToSend.append(
      "contact_person_name",
      updatedFormData.contact_person_name
    );
    formDataToSend.append(
      "patient_department",
      updatedFormData.patient_department
    );
    formDataToSend.append("patient_height", updatedFormData.patient_height);
    formDataToSend.append("patient_weight", updatedFormData.patient_weight);
    formDataToSend.append(
      "patient_passport_number",
      updatedFormData.patient_passport_number
    );
    formDataToSend.append(
      "patient_visa_number",
      updatedFormData.patient_visa_number
    );
    formDataToSend.append("doctor_name", updatedFormData.doctor_name);
    formDataToSend.append("assign_to", updatedFormData.assign_to);
    formDataToSend.append("patient_address", updatedFormData.patient_address);
    formDataToSend.append("lengthofstay", updatedFormData.lengthofstay);
    formDataToSend.append("embassy", updatedFormData.embassy);
    formDataToSend.append("invitationFor", updatedFormData.invitationFor);
    formDataToSend.append(
      "invetition_paragraph",
      updatedFormData.invetition_paragraph || ""
    );

    if (updatedFormData.invitationFor !== "Patient") {
      formDataToSend.append(
        "invetition_attendant",
        JSON.stringify(updatedFormData.invetition_attendant)
      );

      updatedFormData.invetition_attendant.forEach((attendant, index) => {
        if (Array.isArray(attendant.docs)) {
          attendant.docs.forEach((doc, docIndex) => {
            formDataToSend.append(`attendant_${index}_doc_${docIndex}`, doc);
          });
        }
      });
    }

    const selectedCompany = company[0];
    const rowData = {
      ...updatedFormData,
      invitationFile: "true",
      company_contact: selectedCompany?.company_contact || null,
      company_whatsapp:
        selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
      company_whatsapps: selectedCompany?.company_whatsapp || null,
      company_address: selectedCompany?.company_address || null,
      company_website: selectedCompany?.company_website || null,
      company_email: selectedCompany?.company_email?.[0]?.email || null,
      company_name: selectedCompany?.company_name || null,
    };

    try {
      // Generate PDF
      const pdfContent = await GeneratePDF(rowData);
      const pdfOptions = {
        margin: [0, 0, 0, 0],
        filename: `${rowData.patient_id}-invitation.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "px", format: [1250, 842], orientation: "portrait" },
      };

      const pdfBlob = await html2pdf()
        .set(pdfOptions)
        .from(pdfContent)
        .outputPdf("blob");

      // Send PDF to backend
      const pdfFormData = new FormData();
      pdfFormData.append("moduleName", "Invitation");
      pdfFormData.append("patientId", rowData.patient_id);
      pdfFormData.append("patientName", rowData.patient_name);
      pdfFormData.append("patientDepartment", rowData.patient_department);
      pdfFormData.append("patientCountry", rowData.patient_country);
      pdfFormData.append("hospitalName", rowData.invetition_hospital);
      pdfFormData.append(
        "pdf",
        pdfBlob,
        `${rowData.patient_id}-invitation.pdf`
      );

      await http.post("/save_pdf", pdfFormData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Submit form data
      await postData("/invitation", formDataToSend, true);

      // Add new doctor if not exists
      const fndDoctorName = doctor.find(
        (ele) => ele.doctor_name === updatedFormData.doctor_name
      );
      if (!fndDoctorName) {
        await postData("/doctor_profile", {
          doctor_name: updatedFormData.doctor_name,
        });
      }

      // Update patient data
      await putData(
        `/patientEditById/${updatedFormData.unique_id}`,
        updatedFormData
      );
    } catch (error) {
      console.error("Error in form submission:", error);
      // swal("Oops", "An error occurred during submission", "error");
      setPending(false);
      setLoading(false);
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

  const inputStyles = {
    width: "100%",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none",
    maxWidth: "100%",
  };

  // const isDisabled =
  //     !Array.isArray(formData.invetition_attendant) ||
  //     formData.invetition_attendant.length === 0 ||
  //     formData.invetition_attendant.some(att =>
  //         !att.attendant ||
  //         !att.relation ||
  //         !att.passportNo ||
  //         !att.docs || att.docs.length === 0
  //     ) ||
  //     formData.doctor_name === '' ||
  //     formData.invetition_date === null ||
  //     formData.invetition_hospital === '';
  const isDisabled =
    formData.doctor_name === "" ||
    formData.invetition_date === null ||
    formData.invetition_hospital === "" ||
    (formData.invitationFor !== "Patient" &&
      (!Array.isArray(formData.invetition_attendant) ||
        formData.invetition_attendant.length === 0 ||
        formData.invetition_attendant.some(
          (att) =>
            !att.attendant ||
            !att.relation ||
            !att.passportNo ||
            !att.docs ||
            att.docs.length === 0
        )));

  return (
    // <!-- Row 2 -->
    <>
      <div className="collapse" id="invitation">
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
                      data-target="#invitation"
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
                      data-target="#invitation"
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
                      {errorMsg.patient_name && (
                        <span className="text-danger">
                          {errorMsg.patient_name}
                        </span>
                      )}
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
                        <input
                          type="text"
                          className="form-control"
                          name="patient_mobile"
                          value={formData.patient_mobile}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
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
                      {errorMsg.patient_age && (
                        <span className="text-danger">
                          {errorMsg.patient_age}
                        </span>
                      )}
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
                      {errorMsg.patient_dob && (
                        <span className="text-danger">
                          {errorMsg.patient_dob}
                        </span>
                      )}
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
                      {errorMsg.contact_person_name && (
                        <span className="text-danger">
                          {errorMsg.contact_person_name}
                        </span>
                      )}
                    </div>
                    <div className="col-sm-5">
                      <p className="mb-0">
                        <i className="far fa-phone-volume mr-1"></i> Contact
                        Person Number
                      </p>
                    </div>
                    <div className="col-sm-5 mt-1">
                      <div className="input-group">
                        <input
                          type="text"
                          className="form-control"
                          name="contact_person_mobile"
                          value={formData.contact_person_mobile}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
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
                      {errorMsg.patient_department && (
                        <span className="text-danger">
                          {errorMsg.patient_department}
                        </span>
                      )}
                    </div>
                  </div>
                  <hr />
                </div>

                <div className="row">
                  <div className="col-sm-5">
                    <p className="mb-0">
                      <i className="fad fa-id-card mr-1"></i> Patient Passport
                    </p>
                  </div>
                  <div className="col-sm-5">
                    <div className="form-inline">
                      <div className="custom-control custom-radio">
                        <input
                          type="radio"
                          id="Passport-Yes"
                          name="Passport-Check"
                          className="custom-control-input"
                          value="Yes"
                          onChange={handlePassportChange}
                          disabled
                          checked={
                            passportCheck === "Yes" ||
                            (formData.patient_passport_photo?.length > 0 &&
                              passportCheck !== "No")
                          }
                        />
                        <label
                          className="custom-control-label"
                          htmlFor="Passport-Yes"
                        >
                          Yes
                        </label>
                      </div>
                      <div className="custom-control custom-radio">
                        <input
                          type="radio"
                          id="Passport-No"
                          name="Passport-Check"
                          className="custom-control-input"
                          value="No"
                          onChange={handlePassportChange}
                          checked={passportCheck === "No"}
                          disabled
                        />
                        <label
                          className="custom-control-label"
                          htmlFor="Passport-No"
                        >
                          No
                        </label>
                      </div>
                    </div>
                    {(passportCheck === "Yes" ||
                      (formData.patient_passport_photo?.length > 0 &&
                        passportCheck !== "No")) && (
                      <>
                        <div id="Passport-Show" className="input-group">
                          <div className="custom-file">
                            <input
                              name="patient_passport_photo"
                              className="custom-file-input"
                              type="file"
                              accept="image/png, image/gif, image/jpeg, application/pdf"
                              multiple
                              disabled
                              onChange={handleFileChange}
                            />
                            <label
                              className="custom-file-label"
                              htmlFor="inputGroupFile02"
                            >
                              {formData.patient_passport_photo?.length > 0
                                ? `${formData.patient_passport_photo.length} files selected`
                                : ".pdf .png .jpg"}
                            </label>
                          </div>
                        </div>
                        {errorMsg.patient_passport_photo && (
                          <span className="text-danger">
                            {errorMsg.patient_passport_photo}
                          </span>
                        )}
                        <label className="font-weight-semibold my-3">
                          Passport No:
                        </label>
                        <input
                          type="text"
                          name="patient_passport_number"
                          value={formData.patient_passport_number}
                          className="form-control"
                          placeholder=""
                          disabled
                          onChange={handleChange}
                        />
                        {errorMsg.patient_passport_number && (
                          <span className="text-danger">
                            {errorMsg.patient_passport_number}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <div className="col-sm-2 my-3 text-center">
                    {formData.patient_passport_photo?.length > 0 && (
                      <div className="image-container">
                        {/* {formData.patient_passport_photo.map((file, index) => {
                                                    const isFileString = typeof file === 'string';
                                                    const fileType = isFileString ? file.split('.').pop() : file.type;

                                                    return (
                                                        <div key={index}>
                                                            {fileType === 'pdf' || fileType === 'application/pdf' ? (
                                                                <div>
                                                                    <img src="https://cdn-icons-png.flaticon.com/512/337/337946.png" alt="PDF Logo" style={{ width: "100px", height: "100px" }} />
                                                                </div>
                                                            ) : (
                                                                <img
                                                                    src={isFileString ? file : URL.createObjectURL(file)}
                                                                    alt={`Passport Preview ${index + 1}`}
                                                                    className="img-fluid"
                                                                    style={{ height: "auto", width: "100px" }}
                                                                />
                                                            )}
                                                        </div>
                                                    );
                                                })} */}
                        {formData.patient_passport_photo.map((photo, index) => {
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
                                alt={`Passport Document ${index + 1}`}
                                width={80}
                                height={80}
                              />
                              <div className="mt-2">
                                <span>{photo.filename || ""}</span>
                              </div>
                            </a>
                          );
                        })}
                        {/* <a
                                                    href="#"
                                                    data-toggle="modal"
                                                    data-target="#document-modal"
                                                    className="btn btn-view"
                                                    style={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        zIndex: 10
                                                    }}
                                                >
                                                    <i className="fad fa-eye"></i>
                                                </a> */}
                      </div>
                    )}
                  </div>
                </div>
                <hr />

                <div className="row">
                  <div className="col-sm-5">
                    <p className="mb-0">
                      <i className="fad fa-id-card mr-1"></i> Patient Visa
                    </p>
                  </div>
                  <div className="col-sm-5">
                    <div className="form-inline">
                      <div className="custom-control custom-radio">
                        <input
                          type="radio"
                          id="Visa-Yes"
                          name="Visa-Check"
                          className="custom-control-input"
                          value="Yes"
                          onChange={handleVisaChange}
                          disabled
                          checked={
                            visaCheck === "Yes" ||
                            (formData.patient_visa_photo?.length > 0 &&
                              visaCheck !== "No")
                          }
                        />
                        <label
                          className="custom-control-label"
                          htmlFor="Visa-Yes"
                        >
                          Yes
                        </label>
                      </div>
                      <div className="custom-control custom-radio">
                        <input
                          type="radio"
                          id="Visa-No"
                          name="Visa-Check"
                          className="custom-control-input"
                          value="No"
                          disabled
                          onChange={handleVisaChange}
                          checked={visaCheck === "No"}
                        />
                        <label
                          className="custom-control-label"
                          htmlFor="Visa-No"
                        >
                          No
                        </label>
                      </div>
                    </div>
                    {(visaCheck === "Yes" ||
                      (formData.patient_visa_photo?.length > 0 &&
                        visaCheck !== "No")) && (
                      <>
                        <div id="Visa-Show" className="input-group">
                          <div className="custom-file">
                            <input
                              name="patient_visa_photo"
                              className="custom-file-input"
                              type="file"
                              accept="image/png, image/gif, image/jpeg, application/pdf"
                              multiple
                              disabled
                              onChange={handleFileChange}
                            />
                            <label
                              className="custom-file-label"
                              htmlFor="inputGroupFile02"
                            >
                              {formData.patient_visa_photo?.length > 0
                                ? `${formData.patient_visa_photo.length} files selected`
                                : ".pdf .png .jpg"}
                            </label>
                          </div>
                        </div>
                        {errorMsg.patient_visa_photo && (
                          <span className="text-danger">
                            {errorMsg.patient_visa_photo}
                          </span>
                        )}
                        <label className="font-weight-semibold my-3">
                          Visa No:
                        </label>
                        <input
                          type="text"
                          name="patient_visa_number"
                          value={formData.patient_visa_number}
                          className="form-control"
                          placeholder=""
                          disabled
                          onChange={handleChange}
                        />
                        {errorMsg.patient_visa_number && (
                          <span className="text-danger">
                            {errorMsg.patient_visa_number}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <div className="col-sm-2 my-3 text-center">
                    {formData.patient_visa_photo?.length > 0 && (
                      <div className="image-container">
                        {formData.patient_visa_photo.map((photo, index) => {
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
                                alt={`Visa Document ${index + 1}`}
                                width={80}
                                height={80}
                              />
                              <div className="mt-2">
                                <span>{photo.filename || ""}</span>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <hr />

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

                <div className="row">
                  <div className="col-sm-5">
                    <p className="mb-0">Invitation For</p>
                  </div>
                  <div className="col-sm-5">
                    <Select
                      styles={customStyles1}
                      options={invitationForOptions}
                      value={
                        formData.invitationFor
                          ? invitationForOptions.find(
                              (option) =>
                                option.value === formData.invitationFor
                            )
                          : null
                      }
                      onChange={handleInvitationForSelect}
                      menuPortalTarget={document.body}
                      menuPosition="fixed"
                    />
                  </div>
                </div>
                <hr />

                {/* <!-- Invitation Formik Form Starts--> */}
                <h5 className="font-weight-bold">Invitation</h5>
                <hr />
                <Formik
                  initialValues={{
                    invetition_hospital: "",
                    invetition_date: "",
                    embassy: "",
                    lengthofstay: "",
                    doctor_name: "",
                    invetition_attendant: [
                      {
                        attendant: "",
                        relation: "Relative",
                        docs: [],
                        passportNo: "",
                      },
                    ],
                  }}
                  onSubmit={(values, { setSubmitting }) => {
                    onHandleSubmit({
                      ...formData,
                      invetition_hospital: values.invetition_hospital,
                      invetition_date: values.invetition_date,
                      embassy: values.embassy,
                      lengthofstay: values.lengthofstay,
                      doctor_name: values.doctor_name,
                      invetition_attendant: values.invetition_attendant,
                    });
                    setSubmitting(false);
                  }}
                >
                  {({ values, handleSubmit, isSubmitting, setFieldValue }) => (
                    <form onSubmit={handleSubmit} encType="multipart/form-data">
                      <div className="form-row">
                        <div className="col-sm-12 col-lg-4 form-group">
                          <div className="form-inline">
                            <div className="custom-control custom-radio">
                              <input
                                type="radio"
                                id="flexRadioDefault1"
                                name="flexRadioDefault"
                                className="custom-control-input"
                                value="Yes"
                                checked={isDoctorAvailable}
                                onChange={() => setIsDoctorAvailable(true)}
                              />
                              <label
                                className="custom-control-label mr-2"
                                htmlFor="flexRadioDefault1"
                              >
                                Doctor Name
                              </label>
                            </div>
                            <div className="custom-control custom-radio">
                              <input
                                type="radio"
                                id="flexRadioDefault2"
                                name="flexRadioDefault"
                                className="custom-control-input"
                                value="No"
                                checked={!isDoctorAvailable}
                                onChange={() => setIsDoctorAvailable(false)}
                              />
                              <label
                                className="custom-control-label"
                                htmlFor="flexRadioDefault2"
                              >
                                Enter Doctor Name
                              </label>
                            </div>
                          </div>
                          {isDoctorAvailable ? (
                            <Field name="doctor_name">
                              {({ field }) => (
                                <Select
                                  styles={customStyles1}
                                  options={doctorOptions}
                                  value={
                                    values.doctor_name
                                      ? doctorOptions.find(
                                          (option) =>
                                            option.value === values.doctor_name
                                        )
                                      : null
                                  }
                                  onChange={(selectedOption) => {
                                    setFieldValue(
                                      "doctor_name",
                                      selectedOption.value
                                    );
                                    setFormData((prevState) => ({
                                      ...prevState,
                                      doctor_name: selectedOption.value,
                                    }));
                                  }}
                                  menuPortalTarget={document.body}
                                  menuPosition="fixed"
                                />
                              )}
                            </Field>
                          ) : (
                            <div className="input-group">
                              <div className="input-group-prepend">
                                <span className="input-group-text">Dr.</span>
                              </div>
                              <Field
                                type="text"
                                name="doctor_name"
                                className="form-control"
                                placeholder="Enter Doctor's Name"
                                value={values.doctor_name}
                                onChange={(e) => {
                                  setFieldValue("doctor_name", e.target.value);
                                  setFormData((prevState) => ({
                                    ...prevState,
                                    doctor_name: e.target.value,
                                  }));
                                }}
                                maxLength={50}
                              />
                            </div>
                          )}
                        </div>

                        <div className="col-sm-12 col-lg-4 form-group">
                          <label>Hospital Name</label>
                          <Field name="invetition_hospital">
                            {({ field }) => (
                              <>
                                <Select
                                  styles={customStyles1}
                                  options={hospitalOptions}
                                  value={
                                    values.invetition_hospital
                                      ? hospitalOptions.find(
                                          (option) =>
                                            option.value ===
                                            values.invetition_hospital
                                        )
                                      : null
                                  }
                                  onChange={(selectedOption) => {
                                    setFieldValue(
                                      "invetition_hospital",
                                      selectedOption.value
                                    );
                                    setFormData((prevState) => ({
                                      ...prevState,
                                      invetition_hospital: selectedOption.value,
                                    }));
                                    setErrors((prevState) => ({
                                      ...prevState,
                                      invetition_hospital: "",
                                    }));
                                  }}
                                  menuPortalTarget={document.body}
                                  menuPosition="fixed"
                                />
                                {errorMsg.invetition_hospital && (
                                  <span className="text-danger">
                                    {errorMsg.invetition_hospital}
                                  </span>
                                )}
                              </>
                            )}
                          </Field>
                        </div>

                        <div className="col-sm-12 col-lg-4 form-group">
                          <label>Date Of Travel</label>
                          <Datetime
                            value={selectedDate}
                            onChange={handleDateChange}
                            dateFormat="DD-MMM-YYYY"
                            timeFormat="hh:mm A"
                            inputProps={{
                              placeholder: "Select Date and Time",
                              value: selectedDate
                                ? formatDate(selectedDate)
                                : "",
                            }}
                            isValidDate={(current) =>
                              current.isSameOrAfter(moment().startOf("day"))
                            }
                          />
                          {/* {errorMsg.invetition_date && <span className="text-danger">{errorMsg.invetition_date}</span>} */}
                        </div>
                      </div>
                      <hr />

                      <div className="form-row">
                        <div className="col-sm-12 col-lg-4 form-group">
                          <label>Nearby Indian Embassy</label>
                          <Field name="embassy">
                            {({ field }) => (
                              <>
                                <Select
                                  styles={customStyles1}
                                  options={embassyOptions}
                                  value={
                                    values.embassy
                                      ? embassyOptions.find(
                                          (option) =>
                                            option.value === values.embassy
                                        )
                                      : null
                                  }
                                  onChange={(selectedOption) => {
                                    setFieldValue(
                                      "embassy",
                                      selectedOption.value
                                    );
                                    setFormData((prevState) => ({
                                      ...prevState,
                                      embassy: selectedOption.value,
                                    }));
                                    setErrors((prevState) => ({
                                      ...prevState,
                                      embassy: "",
                                    }));
                                  }}
                                  menuPortalTarget={document.body}
                                  menuPosition="fixed"
                                />
                                {errorMsg.embassy && (
                                  <span className="text-danger">
                                    {errorMsg.embassy}
                                  </span>
                                )}
                              </>
                            )}
                          </Field>
                        </div>
                        <div className="col-sm-12 col-lg-4 form-group">
                          <label>Expected Length of Stay</label>
                          <Field name="invetition_hospital">
                            {({ field }) => (
                              <>
                                <Select
                                  styles={customStyles1}
                                  options={lengthOfStayOptions}
                                  value={
                                    values.lengthofstay
                                      ? lengthOfStayOptions.find(
                                          (option) =>
                                            option.value === values.lengthofstay
                                        )
                                      : null
                                  }
                                  onChange={(selectedOption) => {
                                    setFieldValue(
                                      "lengthofstay",
                                      selectedOption.value
                                    );
                                    setFormData((prevState) => ({
                                      ...prevState,
                                      lengthofstay: selectedOption.value,
                                    }));
                                    setErrors((prevState) => ({
                                      ...prevState,
                                      lengthofstay: "",
                                    }));
                                  }}
                                  menuPortalTarget={document.body}
                                  menuPosition="fixed"
                                />
                                {errorMsg.lengthofstay && (
                                  <span className="text-danger">
                                    {errorMsg.lengthofstay}
                                  </span>
                                )}
                              </>
                            )}
                          </Field>
                        </div>
                      </div>
                      <hr />

                      <FieldArray name="invetition_attendant">
                        {({ push, remove }) => (
                          <div>
                            {values.invetition_attendant.map(
                              (attendee, index) => (
                                <div className="form-row mb-3" key={index}>
                                  <div className="col-sm-12 col-lg-3 form-group">
                                    <label>Attendant {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`invetition_attendant.${index}.attendant`}
                                        className="form-control"
                                        placeholder=""
                                        value={attendee.attendant}
                                        onChange={(e) => {
                                          setFieldValue(
                                            `invetition_attendant.${index}.attendant`,
                                            e.target.value
                                          );
                                          const updatedAttendants = [
                                            ...values.invetition_attendant,
                                          ];
                                          updatedAttendants[index].attendant =
                                            e.target.value;
                                          setFormData((prevState) => ({
                                            ...prevState,
                                            invetition_attendant:
                                              updatedAttendants,
                                          }));
                                        }}
                                      />
                                    </div>
                                  </div>
                                  <div className="col-sm-12 col-lg-3 form-group">
                                    <label>Relation</label>
                                    <Field
                                      name={`invetition_attendant.${index}.relation`}
                                      render={({ field }) => (
                                        <Select
                                          styles={customStyles1}
                                          options={relationOptions}
                                          value={relationOptions.find(
                                            (option) =>
                                              option.value === field.value
                                          )}
                                          onChange={(selectedOption) => {
                                            setFieldValue(
                                              `invetition_attendant.${index}.relation`,
                                              selectedOption.value
                                            );
                                            const updatedAttendants = [
                                              ...values.invetition_attendant,
                                            ];
                                            updatedAttendants[index].relation =
                                              selectedOption.value;
                                            setFormData((prevState) => ({
                                              ...prevState,
                                              invetition_attendant:
                                                updatedAttendants,
                                            }));
                                          }}
                                          menuPortalTarget={document.body}
                                          menuPosition="fixed"
                                        />
                                      )}
                                    />
                                  </div>
                                  <div className="col-sm-12 col-lg-3 form-group">
                                    <label>Passport No.</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`invetition_attendant.${index}.passportNo`}
                                        className="form-control"
                                        placeholder=""
                                        value={attendee.passportNo}
                                        onChange={(e) => {
                                          setFieldValue(
                                            `invetition_attendant.${index}.passportNo`,
                                            e.target.value
                                          );
                                          const updatedAttendants = [
                                            ...values.invetition_attendant,
                                          ];
                                          updatedAttendants[index].passportNo =
                                            e.target.value;
                                          setFormData((prevState) => ({
                                            ...prevState,
                                            invetition_attendant:
                                              updatedAttendants,
                                          }));
                                        }}
                                      />
                                    </div>
                                  </div>
                                  <div className="col-sm-12 col-lg-3 form-group">
                                    <label>Attendant Passport</label>
                                    <div
                                      id="Passport-Show"
                                      className="input-group"
                                    >
                                      <div className="custom-file">
                                        <input
                                          name={`invetition_attendant.${index}.docs`}
                                          className="custom-file-input"
                                          type="file"
                                          accept="image/png, image/gif, image/jpeg, application/pdf"
                                          multiple
                                          onChange={(e) => {
                                            const files = Array.from(
                                              e.currentTarget.files
                                            );
                                            const updatedAttendants = [
                                              ...values.invetition_attendant,
                                            ];
                                            updatedAttendants[index].docs =
                                              files;
                                            setFieldValue(
                                              `invetition_attendant.${index}.docs`,
                                              files
                                            );
                                            setFormData((prevState) => ({
                                              ...prevState,
                                              invetition_attendant:
                                                updatedAttendants,
                                            }));
                                          }}
                                        />
                                        <label
                                          className="custom-file-label"
                                          htmlFor="inputGroupFile02"
                                        >
                                          {values.invetition_attendant[index]
                                            .docs.length > 0
                                            ? `${values.invetition_attendant[index].docs.length} files`
                                            : ".pdf .png .jpg"}
                                        </label>
                                      </div>
                                      {values.invetition_attendant[index].docs
                                        .length > 0 && (
                                        <div>
                                          {/* Modal Trigger */}
                                          {/* <a
                                                                                                                                                                href="javascript:void(0);"
                                                                                                                                                                className="btn btn-view btn-xs m-1"
                                                                                                                                                                data-toggle="modal"
                                                                                                                                                                data-target="#document-attendant-modal"
                                                                                                                                                            >
                                                                                                                                                                <i className="fad fa-eye"></i>
                                                                                                                                                            </a> */}

                                          {/* Document Thumbnails or Icons */}
                                          <div className="d-flex flex-wrap">
                                            {values.invetition_attendant[
                                              index
                                            ].docs.map((photo, docIndex) => {
                                              const isGoogleDriveLink =
                                                typeof photo.url === "string" &&
                                                photo.url.includes(
                                                  "drive.google"
                                                );
                                              const link = isGoogleDriveLink
                                                ? photo.url
                                                : `${window.location.origin}/${
                                                    photo.url || photo.url
                                                  }`;
                                              const isPdfType =
                                                photo.type &&
                                                photo.type.includes("pdf");

                                              return (
                                                <a
                                                  key={docIndex}
                                                  href={link}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="d-inline-block text-center m-1"
                                                >
                                                  <img
                                                    src={
                                                      isPdfType
                                                        ? pdfIcon
                                                        : imgIcon
                                                    }
                                                    alt={`Document ${
                                                      docIndex + 1
                                                    }`}
                                                    width={30}
                                                    height={30}
                                                  />
                                                  {/* <div className="mt-1">
                                                                                                                                                                                <span style={{ fontSize: '12px' }}>
                                                                                                                                                                                    {photo.filename || `Doc ${docIndex + 1}`}
                                                                                                                                                                                </span>
                                                                                                                                                                            </div> */}
                                                </a>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}
                                      <div className="input-group-append">
                                        <button
                                          type="button"
                                          className="btn"
                                          onClick={() => remove(index)}
                                        >
                                          <i className="fas fa-minus"></i>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                push({
                                  attendant: "",
                                  relation: "Relative",
                                  docs: [],
                                })
                              }
                              className="btn"
                            >
                              <i className="fas fa-plus"></i> Add Attendant
                            </button>
                          </div>
                        )}
                      </FieldArray>
                    </form>
                  )}
                </Formik>
                {/* <!-- Invitation Formik Form Ends--> */}
                <hr />
                <div className="form-row">
                  <div className="col-12 form-group">
                    <JoditEditor
                      value={formData.invetition_paragraph} // Use formData state for paragraph content
                      config={config}
                      tabIndex={1} // tabIndex of textarea
                      onBlur={(newContent) =>
                        setFormData({
                          ...formData,
                          invetition_paragraph: newContent,
                        })
                      } // Update state on blur
                      onChange={(content) => {
                        setFormData({
                          ...formData,
                          addfaq_invetition_paragraphanswer: content,
                        });
                      }}
                    />
                  </div>
                </div>
                <hr />

                <div className="form-group float-right">
                  <div className="col-sm-12">
                    <button
                      className="btn btn-primary btn-sm float-right mt-1 btn-multiple-state"
                      onClick={handleSubmit}
                      disabled={isDisabled || isPending || loading}
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        "Send Invitation"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Passport Modal */}
      {/* <div className="modal fade" id="document-modal" tabIndex="-1" role="dialog" aria-labelledby="document-modal-label" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="document-modal-label">Passport</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                {formData.patient_passport_photo?.map((file, index) => {
                                    const isFileString = typeof file === 'string';
                                    const fileURL = isFileString ? `${window.location.origin}/${file}` : URL.createObjectURL(file);
                                    const isPDF = isFileString ? file.endsWith('.pdf') : file.type === 'application/pdf';
                                    console.log("fileURL", fileURL)
                                    return (
                                        <div key={index} className="mb-3">
                                            {isPDF ? (
                                                <embed
                                                    src={fileURL}
                                                    type="application/pdf"
                                                    width="100%"
                                                    height="500px"
                                                />
                                            ) : (
                                                <img
                                                    src={fileURL}
                                                    alt={`Passport ${index + 1}`}
                                                    className="img-fluid"
                                                    style={{ height: "auto", width: "100%" }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-primary" data-dismiss="modal">Okay</button>
                        </div>
                    </div>
                </div>
            </div> */}
      {/* Upload Passport Modal Ends */}

      {/* Upload Visa Modal */}
      {/* <div className="modal fade" id="document-visa-modal" tabIndex="-1" role="dialog" aria-labelledby="document-modal-label" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="document-modal-label">Visa</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <div>
                                {formData.patient_visa_photo?.map((file, index) => {
                                    const isFileString = typeof file === 'string';
                                    const fileURL = isFileString ? `${window.location.origin}/${file}` : URL.createObjectURL(file);
                                    const isPDF = isFileString ? file.endsWith('.pdf') : file.type === 'application/pdf';

                                    return (
                                        <div key={index} className="mb-3">
                                            {isPDF ? (
                                                <embed
                                                    src={fileURL}
                                                    type="application/pdf"
                                                    width="100%"
                                                    height="500px"
                                                />
                                            ) : (
                                                <img
                                                    src={fileURL}
                                                    alt={`Visa ${index + 1}`}
                                                    className="img-fluid"
                                                    style={{ height: "auto", width: "100%" }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-primary" data-dismiss="modal">Okay</button>
                        </div>
                    </div>
                </div>
            </div> */}
      {/* Upload Visa Modal Ends */}

      {/* Upload Attendant Passport Modal */}
      <div
        className="modal fade"
        id="document-attendant-modal"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="document-modal-label"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="document-modal-label">
                Attendant Passport
              </h5>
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
              {formData.invetition_attendant?.map((attendant, aIndex) => (
                <div key={aIndex}>
                  <h6>
                    Attendant {aIndex + 1}: {attendant.attendant}
                  </h6>
                  {attendant.docs?.length > 0 ? (
                    attendant.docs.map((file, fIndex) => {
                      const isFileString = typeof file === "string";
                      const fileURL = isFileString
                        ? `${window.location.origin}/${file}`
                        : URL.createObjectURL(file);
                      const isPDF = isFileString
                        ? file.endsWith(".pdf")
                        : file.type === "application/pdf";
                      return (
                        <div key={fIndex} className="mb-3">
                          {isPDF ? (
                            <embed
                              src={fileURL}
                              type="application/pdf"
                              width="100%"
                              height="500px"
                            />
                          ) : (
                            <img
                              src={fileURL}
                              alt={`Attendant ${aIndex + 1} Document ${
                                fIndex + 1
                              }`}
                              className="img-fluid"
                              style={{ height: "auto", width: "100%" }}
                            />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-muted">No documents uploaded.</p>
                  )}
                </div>
              ))}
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
      {/* Upload Attendant Passport Modal Ends */}
    </>
  );
}

export default InvitationCollapse;
