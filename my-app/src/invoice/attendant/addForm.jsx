import React, { useEffect, useMemo, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { appointmentActions } from '../../store/appointmentSlice';
import Select from 'react-select';
import Datetime from 'react-datetime';
import moment from 'moment';
import swal from "sweetalert"; // Import SweetAlert
import JoditEditor from 'jodit-react';
import pdfIcon from '../../assets/pdfImg/pdfIcon.png';
import GeneratePDF from './generatePDF';
import html2pdf from 'html2pdf.js';

function AttendantCollapse({ onHandleSubmit, decoded, doctor, setIsDataUpdated, company }) {
    // Initialize formData with default values
    const [formData, setFormData] = useState({
        location: [],
        start_date: '',
        end_date: '',
        invoice_amount: '',
        attendant_invoice_status: '',

        // Add initial values for other fields
        unique_id: '',
        patient_id: '',
        patient_name: '',
        patient_status: '',
        patient_mobile: '',
        patient_gender: '',
        patient_age: '',
        patient_month: '',
        patient_dob: '',
        patient_country: '',
        contact_person_mobile: '',
        contact_person_name: '',
        patient_department: '',
        patient_height: '',
        patient_weight: '',
        assign_to: '',
        patient_passport_number: '',
        patient_passport_photo: [],
        assistant_comment: []
    });
    const [loading, setLoading] = useState(false);
    const [gender, setGender] = useState([]);
    const [country, setCountry] = useState([]);
    const [department, setDepartment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [patientlist, setPatientlist] = useState([]);
    const [patientSel, setPatientsel] = useState('');
    const [prnSel, setPRNData] = useState('');
    const [patientID, setID] = useState('');
    const [errorMsg, setErrors] = useState({});

    const index = patientID ? patientlist.findIndex((ele) => ele.unique_id === patientID) : -1;
    const patient = index !== -1 ? patientlist[index] : null;
    const dispatch = useDispatch();

    //***********************************DATE & TIME PICKER************************************************** */
    const [selectedDate, setSelectedDate] = useState(null);

    const handleDateChange = (date) => {
        if (date && moment(date).isValid()) {
            // Check if the selected date and time is in the past
            if (moment(date).isBefore(moment().startOf('day'))) {
                setSelectedDate(null);
            } else {
                setSelectedDate(date);
            }
        }
        setErrors(prevState => ({
            ...prevState,
            doctor_date: ''
        }));
    };

    const formatDate = (date) => {
        return date ? moment(date).format("DD-MMM-YYYY") : '';
    };

    const formatTime = (date) => {
        return date ? moment(date).format("hh:mm A") : '';
    };
    //************************************************************************************** */

    const resetForm = () => {
        setFormData({
            doctor_name: '',
            hospital_name: '',
            doctor_date: '',
            appointment_paragraph: '',
            unique_id: '',
            patient_id: '',
            patient_name: '',
            patient_status: '',
            patient_mobile: '',
            patient_gender: '',
            patient_age: '',
            patient_month: '',
            patient_dob: '',
            patient_country: '',
            contact_person_mobile: '',
            contact_person_name: '',
            patient_department: '',
            patient_height: '',
            patient_weight: '',
            assign_to: '',
            patient_passport_number: '',
            patient_passport_photo: [],
            assistant_comment: []
        });

        // Additional clearing logic
        setSelectedDate(null);
        setPatientsel('');
        setID('');
        setPassportCheck('No');
        setPassportPhotoChanged(false);
        setErrors({}); // Clear errors
    };

    useEffect(() => {
        if (patient) {
            // Initialize form data with default values or values from props
            const initialFormData = {
                unique_id: patient.unique_id || '',
                patient_id: patient.patient_id || '',
                patient_name: patient.patient_name || '',
                patient_status: patient.patient_status || '',     
                patient_mobile: patient.patient_mobile || '',
                patient_gender: patient.patient_gender || '',
                patient_dob: patient.patient_dob || '',
                patient_country: patient.patient_country || '',
                contact_person_mobile: patient.contact_person_mobile || '',
                contact_person_name: patient.contact_person_name || '',
                patient_department: patient.patient_department || '',
                patient_height: patient.patient_height || '',
                patient_weight: patient.patient_weight || '',
                patient_age: patient.patient_age || '',
                patient_month: patient.patient_month || '',
                assign_to: patient.assign_to || '',
                patient_passport_number: patient.patient_passport_number || '',
                patient_passport_photo: patient.patient_passport_photo || [],
                assistant_comment: patient.assistant_comment || [],
            };

            // Update form data for mobile and contact person mobile
            const updatedFormData = {
                ...initialFormData
            };

            // Set form data with updated values
            setFormData(updatedFormData);
        }
    }, [patient]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
    };

    useEffect(() => {
        const fetchData = async (url, setState, processData = data => data) => {
            try {
                const response = await http.get(url);
                setState(processData(response.data));
            } catch (error) {
                console.error(`Error fetching data from ${url}:`, error);
            }
        };

        fetchData("/gender", setGender);
        fetchData("/country", setCountry);
        fetchData("/department", setDepartment);

        fetchData("/userData", (userData) => {
            // Once userData (assign) is available, proceed with filtering patient data
            fetchData("/patient_list", (patientData) => {
                // Filter out patients where assign_to is not an empty string (general filter)
                const filteredPatientList = patientData.patientlist.filter(patient => patient.assign_to !== '');

                // Check user role and apply further filtering logic
                let finalFilteredList = [];

                if (decoded.user_role === 'Medical Assistant') {
                    // Filter patients based on the assign data
                    finalFilteredList = filteredPatientList.filter(patient => {
                        return userData.userData.some(assignEntry =>
                            assignEntry.user_email === decoded.user_email &&
                            assignEntry.user_name === patient.assign_to
                        );
                    });
                } else if (['Hospital Coordinator', 'Data Manager', 'Super Admin', 'Admin'].includes(decoded.user_role)) {
                    // Show both assigned and unassigned patients
                    finalFilteredList = patientData.patientlist;
                }
                // Dispatch the filtered list to the store
                setPatientlist(finalFilteredList);
            });
        });
        fetchData("/hospital", setHospital);
    }, []);

    // Gender Select...
    const handleGenderSelect = (selectedOption) => {
        setFormData({ ...formData, patient_gender: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_gender": "", // Clear error on change
        }));
    };

    const genderOptions = gender
        .sort((a, b) => a.gender_name.localeCompare(b.gender_name))
        .map(ele => ({
            label: ele.gender_name,
            value: ele.gender_name
        }));

    // Country_name Select...
    const handleCountrySelect = (selectedOption) => {
        setFormData({ ...formData, patient_country: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_country": "", // Clear error on change
        }));
    };

    const countryOptions = country
        .sort((a, b) => a.country_name.localeCompare(b.country_name))
        .map(country => ({
            label: country.country_name,
            value: country.country_name
        }));

    // doctor_profile Select...
    const handleDoctorSelect = (selectedOption) => {
        setFormData({ ...formData, doctor_name: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "doctor_name": "", // Clear error on change
        }));
    };
    const doctorOptions = doctor
        .sort((a, b) => a.doctor_name.localeCompare(b.doctor_name))
        .map(ele => ({
            label: ele.doctor_name,
            value: ele.doctor_name
        }));

    //handle patient select by id and name starts********************************************************
    const handlePatientSelect = (selectedOption) => {
        const selectedPatient = patientlist.find((ele) => ele.patient_name === selectedOption.value);
        if (selectedPatient) {
            setPRNData(selectedPatient.patient_id);
            setPatientsel(selectedPatient.patient_name);
            setID(selectedPatient.unique_id);
        }
    };
    const handlePrnSelect = (selectedOption) => {
        const selectedPatient = patientlist.find((ele) => ele.patient_id === selectedOption.value);
        if (selectedPatient) {
            setPRNData(selectedPatient.patient_id);
            setPatientsel(selectedPatient.patient_name);
            setID(selectedPatient.unique_id);
        }
    };
    const patientOptions = patientlist
        .sort((a, b) => a.patient_name.localeCompare(b.patient_name))
        .map(ele => ({
            label: ele.patient_name,
            value: ele.patient_name,
            id: ele.unique_id,
            prn: ele.patient_id,
        }));

    const prnOptions = patientlist
        .sort((a, b) => a.patient_id.localeCompare(b.patient_id))
        .map(ele => ({
            label: ele.patient_id,
            value: ele.patient_id,
            id: ele.unique_id,
            name: ele.patient_name,
        }));
    //handle patient select by id and name ends********************************************************

    const handleHospitalSelect = (selectedOption) => {
        setFormData({ ...formData, hospital_name: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "hospital_name": "", // Clear error on change
        }));
    };
    const hospitalOptions = hospital
        .filter(ele => ele.hospital_email && ele.hospital_email.length > 0 && ele.hospital_email[0].email !== '') // Filter hospitals with non-empty email at index 0
        .sort((a, b) => a.hospital_name.localeCompare(b.hospital_name)) // Sort by hospital name
        .map(ele => ({
            label: ele.hospital_name,
            value: ele.hospital_name,
        }));

    // Department Select...
    const handleDepartmentSelect = (selectedOption) => {
        setFormData({ ...formData, patient_department: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_department": "", // Clear error on change
        }));
    };

    const departmentOptions = department
        .sort((a, b) => a.department_name.localeCompare(b.department_name))
        .map(ele => ({
            label: ele.department_name,
            value: ele.department_name
        }));

    const postData = async (url, obj, showSwal = false) => {
        try {
            const formDataToSend = new FormData();
            // Append all fields
            Object.entries(obj).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    value.forEach(file => {
                        formDataToSend.append(key, file);
                    });
                } else {
                    formDataToSend.append(key, value);
                }
            });
            const response = await http.post(url, formDataToSend);

            if (response.status === 200) {
                if (showSwal) {
                    // swal("Success!", response.data.message, "success");
                }
                dispatch(appointmentActions.addAppointment(obj))
                document.getElementById("appointment").classList.remove("show");
                setIsDataUpdated(true);
                // resetForm();
                window.location.reload();
            } else {
                swal("Oops", response.data.message, "error");
            }

        } catch (ex) {
            console.error("Error details:", ex); // Log error details
            swal("Oops", ex.response.data.message, "error");
        } finally {
            setLoading(false);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (patientSel) {
            if (validateForm()) {
                setLoading(true);
                const formData1 = selectedDate;
                formData.doctor_date = formData1.toDate();

                const fndDoctorName = doctor && doctor.length > 0 && doctor.find((ele) => ele.doctor_name === formData.doctor_name);

                try {
                    // Ensure the backend API endpoint is correct and accessible
                    const selectedCompany = company[0];

                    // Ensure formData is properly initialized before usage
                    if (!formData) {
                        throw new Error("formData is not initialized.");
                    }

                    const rowData = {
                        ...formData,
                        // Company details
                        company_contact: selectedCompany?.company_contact || null,
                        company_whatsapp: selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
                        company_whatsapps: selectedCompany?.company_whatsapp || null,
                        company_address: selectedCompany?.company_address || null,
                        company_website: selectedCompany?.company_website || null,
                        company_email: selectedCompany?.company_email?.[0]?.email || null,
                        company_name: selectedCompany?.company_name || null
                    };

                    // Generate PDF from HTML content
                    const pdfContent = GeneratePDF(rowData); // Ensure this returns valid HTML string
                    const pdfOptions = {
                        margin: [0, 0, 0, 0],
                        filename: `${rowData.patient_id}-appointment.pdf`,
                        image: { type: 'jpeg', quality: 0.98 },
                        html2canvas: { scale: 2 },
                        jsPDF: { unit: 'px', format: [1250, 842], orientation: 'portrait' }
                    };

                    const pdfBlob = await html2pdf().set(pdfOptions).from(pdfContent).outputPdf('blob');

                    // Send the PDF blob to the backend
                    const pdfFormData = new FormData();
                    pdfFormData.append('moduleName', 'Appointment');
                    pdfFormData.append('patientId', rowData.patient_id);
                    pdfFormData.append('patientName', rowData.patient_name);
                    pdfFormData.append('patientDepartment', rowData.patient_department);
                    pdfFormData.append('patientCountry', rowData.patient_country);
                    pdfFormData.append('hospitalName', rowData.hospital_name);
                    pdfFormData.append('pdf', pdfBlob, `${rowData.patient_id}-appointment.pdf`);

                    // Error handling for PDF saving
                    try {
                        await http.post('/save_pdf', pdfFormData, {
                            headers: {
                                'Content-Type': 'multipart/form-data'
                            }
                        });
                    } catch (savePdfError) {
                        console.error("Error uploading PDF to backend:", savePdfError);
                        swal("Oops", "Error uploading PDF to backend", "error");
                        return;
                    }

                    // Post data and show SweetAlert on success
                    try {
                        await postData("/appointment", formData, true);
                    } catch (appointmentError) {
                        console.error("Error posting appointment data:", appointmentError);
                        swal("Oops", "Error posting appointment data", "error");
                        return;
                    }

                    if (!fndDoctorName) {
                        try {
                            await postData("/doctor_profile", { doctor_name: formData.doctor_name });
                        } catch (doctorProfileError) {
                            console.error("Error posting doctor profile data:", doctorProfileError);
                            swal("Oops", "Error posting doctor profile data", "error");
                            return;
                        }
                    }

                    try {
                        await putData(`/patientEditById/${formData.unique_id}`, formData);
                    } catch (patientEditError) {
                        console.error("Error updating patient data:", patientEditError);
                        swal("Oops", "Error updating patient data", "error");
                        return;
                    }
                } catch (error) {
                    console.error("Unexpected error during submission:", error);
                    swal("Oops", "An unexpected error occurred", "error");
                } finally {
                    setLoading(false);
                }
            }
        } else {
            swal("Oops", "Please Select Patient first!", "error");
        }
    };


    const validateForm = () => {
        let errorMsg = {};
        let isValid = true;

        // Regex to ensure names do NOT start with 'Dr.' or 'dr.'
        const nameRegex = /^(?!Dr\.|dr\.)\s?([A-Z][a-zA-Z]*\s)*[A-Z][a-zA-Z]*$/;

        if (!formData.hospital_name) {
            errorMsg.hospital_name = "Select Hospital";
            isValid = false;
        }

        if (!formData.doctor_name) {
            errorMsg.doctor_name = "Doctor Name is required.";
            isValid = false;
        } else {
            if (!nameRegex.test(formData.doctor_name)) {
                errorMsg.doctor_name = "The name cannot start with 'Dr.' or 'dr.' and each word should start with a capital letter, only letters are allowed.";
                isValid = false;
            } else if (formData.doctor_name.length > 50) {
                errorMsg.doctor_name = "Name should be less than 50 characters.";
                isValid = false;
            }
        }

        if (!selectedDate) {
            errorMsg.doctor_date = "Choose Date";
            isValid = false;
        } else if (moment(selectedDate).isBefore(moment().startOf('day'))) {
            errorMsg.doctor_date = "Date cannot be in the past";
            isValid = false;
        }
        setErrors(errorMsg);
        return isValid;
    };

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

    return (
        // <!-- Row 2 -->
        <>
            <div className="collapse" id="appointment">
                <form encType="multipart/form-data">
                    <div className="row">
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-body">
                                    <div className="row align-items-center">
                                        <div className="col-10 col-lg-2 mb-3">
                                            <h3>Patient Name</h3>
                                        </div>
                                        <div className="col-2 d-lg-none mb-3 text-right" style={{ marginBottom: '40px' }}>
                                            <button type="button" className="close" aria-label="Close" data-target="#appointment" data-toggle="collapse" aria-expanded="true">
                                                <span aria-hidden="true">&times;</span>
                                            </button>
                                        </div>
                                        <div className="col-12 col-lg-3 mb-3">
                                            <Select
                                                styles={customStyles1}
                                                options={prnOptions}
                                                value={prnSel ? prnOptions.find(option => option.value === prnSel) : null}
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
                                                value={patientSel ? patientOptions.find(option => option.value === patientSel) : null}
                                                onChange={handlePatientSelect}
                                                menuPortalTarget={document.body} // Render dropdown inside the body
                                                menuPosition="fixed" // Keep dropdown in fixed position
                                                placeholder="Select By Patient Name..."
                                            />
                                        </div>
                                        <div className="col-lg-2 d-none d-lg-block text-right" style={{ marginBottom: '60px' }}>
                                            <button type="button" className="close" aria-label="Close" data-target="#appointment" data-toggle="collapse" aria-expanded="true">
                                                <span aria-hidden="true">&times;</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="separator mb-3"></div>
                                    <h5 className="py-0 d-inline-block">Personal Profile</h5>
                                    <a href="#" data-toggle="collapse" data-target="#p-profile" aria-expanded="false" aria-controls="p-profile" className="float-right rotate-chevron btn btn-view">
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
                                                <input type="text" className="form-control" name="patient_id" value={formData.patient_id} onChange={handleChange} disabled />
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
                                                <input type="text" className="form-control" name="patient_name" value={formData.patient_name} onChange={handleChange} disabled />
                                            </div>
                                        </div>
                                        <hr />
                                        <div className="row">
                                            <div className="col-sm-5">
                                                <p className="mb-0">
                                                    <i className="far fa-phone-square-alt mr-1"></i> Patient Phone Number
                                                </p>
                                            </div>
                                            <div className="col-sm-5">
                                                <div className="input-group">
                                                    <input type="text" className="form-control" name="patient_mobile" value={formData.patient_mobile} onChange={handleChange} disabled />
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
                                                    options={genderOptions}
                                                    value={genderOptions.find(option => option.value === formData.patient_gender) || ''}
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
                                                    <i className="far fa-user-headset mr-1"></i> Height & Weight
                                                </p>
                                            </div>
                                            <div className="col-sm-3 col-6">
                                                <label htmlFor="">Height</label>
                                                <div className="input-group" style={{ backgroundColor: '#f2f2f2' }}>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="patient_height"
                                                        value={formData.patient_height}
                                                        onChange={handleChange}
                                                        disabled
                                                        style={{ backgroundColor: '#f2f2f2' }}
                                                    />
                                                    <div className="input-group-append">
                                                        <span className="input-group-text">cm</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-sm-2 col-6">
                                                <label htmlFor="">Weight</label>
                                                <div className="input-group" style={{ backgroundColor: '#f2f2f2' }}>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="patient_weight"
                                                        value={formData.patient_weight}
                                                        onChange={handleChange}
                                                        disabled
                                                        style={{ backgroundColor: '#f2f2f2' }}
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
                                                <input type="number" className="form-control" name="patient_age" value={formData.patient_age} onChange={handleChange} disabled />
                                                {/* {errorMsg.patient_age && <span className="text-danger">{errorMsg.patient_age}</span>} */}
                                            </div>
                                            <div className="col-sm-2 col-6">
                                                <label htmlFor="">Month</label>
                                                <input type="number" className="form-control" name="patient_month" value={formData.patient_month} onChange={handleChange} disabled />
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
                                                <input type="date" className="form-control" name="patient_dob" value={formData.patient_dob} onChange={handleChange} disabled />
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
                                                    value={countryOptions.find(option => option.value === formData.patient_country)}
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
                                                    <i className="far fa-user-check mr-1"></i> Contact Person Name
                                                </p>
                                            </div>
                                            <div className="col-sm-5 mb-1">
                                                <input className="form-control" name="contact_person_name" value={formData.contact_person_name} onChange={handleChange} disabled />
                                            </div>
                                            <div className="col-sm-5">
                                                <p className="mb-0">
                                                    <i className="far fa-phone-volume mr-1"></i> Contact Person Number
                                                </p>
                                            </div>
                                            <div className="col-sm-5 mt-1">
                                                <div className="input-group">
                                                    <input type="text" className="form-control" name="contact_person_mobile" value={formData.contact_person_mobile} onChange={handleChange} disabled />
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
                                                    options={departmentOptions}
                                                    value={departmentOptions.find(option => option.value === formData.patient_department)}
                                                    onChange={handleDepartmentSelect}
                                                    isDisabled
                                                />
                                                {/* {errorMsg.patient_department && <span className="text-danger">{errorMsg.patient_department}</span>} */}
                                            </div>
                                            {/* <div className="col-sm-12">
                                        <a className="btn btn-primary btn-sm float-right mt-1" onClick={handleUpdate}>Update</a>
                                    </div> */}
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
                                                        checked={passportCheck === 'Yes' || (formData.patient_passport_photo.length > 0 && passportCheck !== 'No')}
                                                    />
                                                    <label className="custom-control-label" htmlFor="Passport-Yes">Yes</label>
                                                </div>
                                                <div className="custom-control custom-radio">
                                                    <input
                                                        type="radio"
                                                        id="Passport-No"
                                                        name="Passport-Check"
                                                        className="custom-control-input"
                                                        value="No"
                                                        onChange={handlePassportChange}
                                                        checked={passportCheck === 'No'}
                                                    />
                                                    <label className="custom-control-label" htmlFor="Passport-No">No</label>
                                                </div>
                                            </div>
                                            {(passportCheck === 'Yes' || (formData.patient_passport_photo.length > 0 && passportCheck !== 'No')) && (
                                                <>
                                                    <div id="Passport-Show" className="input-group">
                                                        <div className="custom-file">
                                                            <input
                                                                name="patient_passport_photo"
                                                                className="custom-file-input"
                                                                type="file"
                                                                accept="image/png, image/gif, image/jpeg, application/pdf"
                                                                multiple
                                                                onChange={handleFileChange}
                                                            />
                                                            <label className="custom-file-label" htmlFor="inputGroupFile02">
                                                                {formData.patient_passport_photo.length > 0 ? `${formData.patient_passport_photo.length} files selected` : ".pdf .png .jpg"}
                                                            </label>
                                                        </div>
                                                    </div>
                                                    <label className="font-weight-semibold my-3">Passport No:</label>
                                                    <input
                                                        type="text"
                                                        name="patient_passport_number"
                                                        value={formData.patient_passport_number}
                                                        className="form-control"
                                                        placeholder=""
                                                        onChange={handleChange}
                                                        disabled={!passportPhotoChanged}
                                                    />
                                                    {errorMsg.patient_passport_number && <span className="text-danger">{errorMsg.patient_passport_number}</span>}
                                                </>
                                            )}
                                        </div>

                                        <div className="col-sm-2 my-3 text-center">
                                            {formData.patient_passport_photo.length > 0 && (
                                                <div className="image-container">
                                                    {formData.patient_passport_photo.map((file, index) => {
                                                        // Determine if the file is a string (URL) or a File object
                                                        const isFileString = typeof file === 'string';
                                                        const fileType = isFileString ? file.split('.').pop() : file.type;

                                                        return (
                                                            <div key={index}>
                                                                {fileType === 'pdf' || fileType === 'application/pdf' ? (
                                                                    <div>
                                                                        <img src={pdfIcon} alt="PDF Logo" style={{ width: "100px", height: "100px" }} />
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
                                                    })}
                                                    <a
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
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <hr />

                                    {/* <!-- Appointment Form --> */}
                                    <h5 className="font-weight-bold">Appointment</h5>
                                    <hr />

                                    <div className="row">
                                        <div className="col-sm-5">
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
                                                    <label className="custom-control-label mr-2" htmlFor="flexRadioDefault1">
                                                        <i className="far fa-user-md mr-1"></i> Doctor Name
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
                                                    <label className="custom-control-label" htmlFor="flexRadioDefault2">
                                                        <i className="far fa-user-md mr-1"></i> Enter Doctor Name
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-sm-5">
                                            {isDoctorAvailable ? (
                                                <>
                                                    <Select
                                                        styles={customStyles1}
                                                        options={doctorOptions}
                                                        value={formData.doctor_name ? doctorOptions.find(option => option.value === formData.doctor_name) : null}
                                                        onChange={(selectedOption) => {
                                                            // Strip out 'Dr.' or 'dr.' from the selected value before updating formData
                                                            const processedValue = selectedOption.value.replace(/^(Dr\.|dr\.)\s*/, '');
                                                            setFormData({ ...formData, doctor_name: processedValue });
                                                            setErrors(prevState => ({
                                                                ...prevState,
                                                                doctor_name: ''
                                                            }));
                                                        }}
                                                        menuPortalTarget={document.body} // Dropdown inside body
                                                        menuPosition="fixed" // Fixed dropdown position
                                                    />
                                                </>
                                            ) : (
                                                <>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Enter Doctor's Name"
                                                        value={formData.doctor_name}
                                                        onChange={(e) => {
                                                            setFormData(prevState => ({
                                                                ...prevState,
                                                                doctor_name: e.target.value
                                                            }));
                                                        }}
                                                        maxLength={50}
                                                    />
                                                    {errorMsg.doctor_name && <span className="text-danger">{errorMsg.doctor_name}</span>}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <hr />

                                    <div className="row">
                                        <div className="col-sm-5">
                                            <p className="mb-0">
                                                <i className="far fa-hospital mr-1"></i> Hospital Name
                                            </p>
                                        </div>
                                        <div className="col-sm-5">
                                            <Select
                                                styles={customStyles1}
                                                options={hospitalOptions}
                                                value={formData.hospital_name ? hospitalOptions.find(option => option.value === formData.hospital_name) : null}
                                                onChange={handleHospitalSelect}
                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                            />
                                            {errorMsg.hospital_name && <span className="text-danger">{errorMsg.hospital_name}</span>}
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="row">
                                        <div className="col-sm-5">
                                            <p className="mb-0">
                                                <i className="far fa-calendar-edit mr-1"></i> Date & Time
                                            </p>
                                        </div>
                                        <div className="col-sm-3 col-6">
                                            <Datetime
                                                value={selectedDate}
                                                onChange={handleDateChange}
                                                dateFormat="DD-MMM-YYYY"
                                                timeFormat="hh:mm A"
                                                inputProps={{ placeholder: 'Select Date and Time', value: selectedDate ? formatDate(selectedDate) : '' }}
                                                isValidDate={(current) => current.isSameOrAfter(moment().startOf('day'))}
                                            />
                                            {errorMsg.doctor_date && <span className="text-danger">{errorMsg.doctor_date}</span>}
                                        </div>
                                        <div className="col-sm-2 col-6">
                                            <div className="input-group">
                                                <input className="form-control" type="text" value={formatTime(selectedDate)} readOnly />
                                            </div>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="form-row">
                                        <div className="col-12 form-group">
                                            <JoditEditor
                                                value={formData.appointment_paragraph} // Use formData state for paragraph content
                                                config={config}
                                                tabIndex={1} // tabIndex of textarea
                                                onBlur={newContent => setFormData({ ...formData, appointment_paragraph: newContent })} // Update state on blur
                                                onChange={(content) => {
                                                    setFormData({ ...formData, appointment_paragraph: content });
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="form-row float-right">
                                        <div className="col-sm-12">
                                            <button className="btn btn-primary btn-sm float-right mt-1 btn-multiple-state" onClick={handleSubmit}>{loading ? <span className="spinner-border spinner-border-sm"></span> : 'Send Appointment'}</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Upload Passport Modal Starts */}
            <div className="modal fade" id="document-modal" tabIndex="-1" role="dialog" aria-labelledby="document-modal-label" aria-hidden="true">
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
                                {formData.patient_passport_photo.map((file, index) => {
                                    // Check if file is a string (URL) or a File object
                                    const isFileString = typeof file === 'string';
                                    const fileURL = isFileString ? `${window.location.origin}/${file}` : URL.createObjectURL(file);

                                    // Check if file is a PDF or an image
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
            </div>
            {/* Upload Passport Modal Ends */}
        </>
    );
}

export default AttendantCollapse;











