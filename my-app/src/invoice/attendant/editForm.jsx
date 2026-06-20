import React, { useEffect, useMemo, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { appointmentActions } from '../../store/appointmentSlice';
import Select from 'react-select';
import Datetime from 'react-datetime';
import moment from 'moment';
import JoditEditor from 'jodit-react';
import pdfIcon from '../../assets/pdfImg/pdfIcon.png';

function AppointmentEditCollapse({ onHandleSubmit, data1, unique_id, doctor }) {
    const [formData, setFormData] = useState({
        doctor_name: '',
        hospital_name: '',
        doctor_date: '',
        // doctor_time: '',
        appointment_paragraph: '',

        unique_id: '',
        patient_id: '',
        patient_status: '',
        patient_name: '',
        patient_mobile: '',
        patient_gender: '',
        patient_age: '',
        patient_month: '',
        patient_dob: '',
        assign_to: '',
        patient_country: '',
        contact_person_mobile: '',
        contact_person_name: '',
        patient_department: '',
        patient_height: '',
        patient_weight: '',
        patient_passport_number: '',
        patient_passport_photo: [],
        assistant_comment: []
    });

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
    };

    const formatDate = (date) => {
        return date ? moment(date).format("DD-MMM-YYYY") : '';
    };

    const formatTime = (date) => {
        return date ? moment(date).format("hh:mm A") : '';
    };
    //************************************************************************************** */

    const [gender, setGender] = useState([]);
    const [country, setCountry] = useState([]);
    const [department, setDepartment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [patientlist, setPatientlist] = useState([]);
    const [patientSel, setPatientsel] = useState('');
    const [patientID, setID] = useState('');
    const [passportCheck, setPassportCheck] = useState('No');
    const [passportPhotoChanged, setPassportPhotoChanged] = useState(false);

    const [errorMsg, setErrors] = useState({});

    const index = unique_id ? data1.findIndex((ele) => ele.unique_id === unique_id) : -1;
    const patient = index !== -1 ? data1[index] : null;
    const dispatch = useDispatch();

    useEffect(() => {
        if (unique_id) {
            // Initialize form data with default values or values from props
            const initialFormData = {
                doctor_name: patient.doctor_name || '',
                hospital_name: patient.hospital_name || '',
                doctor_date: new Date(patient.doctor_date) || '',
                // doctor_time: patient.doctor_time || '',
                appointment_paragraph: patient.appointment_paragraph || '',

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
                patient_passport_number: patient.patient_passport_number || '',
                patient_passport_photo: patient.patient_passport_photo || [],
                assign_to: patient.assign_to || '',
                assistant_comment: patient.assistant_comment || []
            };

            // Update form data for mobile and contact person mobile
            const updatedFormData = {
                ...initialFormData
            };

            // Set form data with updated values
            setFormData(updatedFormData);
            setPatientsel(patient.patient_name);
            // Set selected date for Datetime component
            setSelectedDate(new Date(patient.doctor_date));

            // Set "Passport-Check" to "No" by default if no passport data
            if (!patient.patient_passport_number && patient.patient_passport_photo.length === 0) {
                setPassportCheck('No');
            } else {
                setPassportCheck('Yes');
            }
        }
    }, [unique_id]);

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
    }), []);

    const handleFileChange = (e) => {
        const { name, files } = e.target;

        if (files.length > 2) {
            alert("You can only upload a maximum of 2 files.");
            return;
        }

        const selectedFiles = Array.from(files);

        setFormData(prevState => ({
            ...prevState,
            [name]: selectedFiles,
        }));

        // Set the corresponding photo changed state
        if (name === 'patient_passport_photo') {
            setPassportPhotoChanged(true);
        } else if (name === 'patient_visa_photo') {
            setVisaPhotoChanged(true);
        }
    };

    const handlePassportChange = (event) => {
        setPassportCheck(event.target.value);
    };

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
        fetchData("/patient_list", setPatientlist, data => data.patientlist);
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

    const handlePatientSelect = (selectedOption) => {
        setPatientsel(selectedOption.value);
        setID(selectedOption.id);
    };
    const patientOptions = patientlist
        .sort((a, b) => a.patient_name.localeCompare(b.patient_name))
        .map(ele => ({
            label: ele.patient_name,
            value: ele.patient_name,
            id: ele.unique_id
        }));

    const handleHospitalSelect = (selectedOption) => {
        setFormData({ ...formData, hospital_name: selectedOption.value });
    };
    const hospitalOptions = hospital
        .sort((a, b) => a.hospital_name.localeCompare(b.hospital_name))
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

    const handleUpdate = (e) => {
        e.preventDefault();
        if (patientSel) {
            if (validateForm()) {
                onHandleSubmit(formData);
            } else {
                console.error("Form submission failed. Please fill in all required fields.");
            }
        } else {
            swal("Oops", "Please Select Paient first!", "error");
        }
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(appointmentActions.updateAppointment(obj));
                // Collapse the form after successful submission
                document.getElementById("edit-appointment").classList.remove("show");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (patientSel) {
            if (validateForm()) {
                let formData1 = null;

                // Check if selectedDate is not null and has changed
                if (selectedDate !== null && !moment(selectedDate).isSame(formData.doctor_date)) {
                    formData1 = selectedDate;
                    formData.doctor_date = formData1.toDate();
                } else {
                    // If selectedDate is null or unchanged, use the existing date and time value
                    formData1 = moment(formData.doctor_date);
                }
                const updatedFormData = {
                    ...formData,
                };
                putData(`/appointment/${unique_id}`, updatedFormData)
            }
        } else {
            swal("Oops", "Please Select Patient first!", "error");
        }
    }
    const validateForm = () => {
        let errorMsg = {};
        let isValid = true;

        // Regex to check names with or without prefixes
        const nameRegex = /^(Dr\.)?\s?([A-Z][a-zA-Z]*\s)*[A-Z][a-zA-Z]*$/;

        // if (!formData.doctor_name) {
        //     errorMsg.doctor_name = "Doctor's Name is Required";
        //     isValid = false;
        // } else if (!nameRegex.test(formData.doctor_name)) {
        //     errorMsg.doctor_name = "Each part of the name should start with a capital letter, and only letters are allowed. Prefixes like 'Dr.' are allowed.";
        //     isValid = false;
        // }
        if (!formData.doctor_name) {
            errorMsg.doctor_name = "Select Doctor";
            isValid = false;
        }

        if (!formData.hospital_name) {
            errorMsg.hospital_name = "Select Hospital";
            isValid = false;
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
            <div className="collapse" id="edit-appointment">
                <form encType="multipart/form-data">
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
                                                value={patientOptions.find(option => option.value === patientSel)}
                                                onChange={handlePatientSelect}
                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                menuPosition="fixed"
                                                isDisabled // Dropdown ko fixed position pe render karne ke liye
                                            />
                                        </div>
                                        <div className="col-2">
                                            <button type="button" className="close" aria-label="Close" data-target="#edit-appointment" data-toggle="collapse" aria-expanded="true">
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
                                                <input type="text" className="form-control" name="patient_name" value={formData.patient_name} onChange={handleChange} disabled />
                                                {/* {errorMsg.patient_name && <span className="text-danger">{errorMsg.patient_name}</span>} */}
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
                                                    {/* <div className="input-group-prepend">
                                                <Select
                                                    options={codeOptions}
                                                    value={codeOptions.find(option => option.value === formData.mobileCode)}
                                                    onChange={handleCodeSelect}
                                                    isDisabled
                                                />
                                            </div> */}
                                                    <input type="text" className="form-control" name="patient_mobile" value={formData.patient_mobile} onChange={handleChange} disabled />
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
                                                {/* {errorMsg.contact_person_name && <span className="text-danger">{errorMsg.contact_person_name}</span>} */}
                                            </div>
                                            <div className="col-sm-5">
                                                <p className="mb-0">
                                                    <i className="far fa-phone-volume mr-1"></i> Contact Person Number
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
                                                    <input type="text" className="form-control" name="contact_person_mobile" value={formData.contact_person_mobile} onChange={handleChange} disabled />
                                                </div>
                                                {/* {errorMsg.contact_person_mobile && <span className="text-danger">{errorMsg.contact_person_mobile}</span>} */}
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
                                                                disabled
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
                                                        disabled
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
                                            <p className="mb-0">
                                                <i className="far fa-user-md mr-1"></i> Doctor Name
                                            </p>
                                        </div>
                                        <div className="col-sm-5">
                                            <Select
                                                styles={customStyles1}
                                                options={doctorOptions}
                                                value={doctorOptions.find(option => {
                                                    // Remove 'Dr.' or 'dr.' prefix from option.value before comparing
                                                    const processedOptionValue = option.value.replace(/^(Dr\.|dr\.)\s*/, '');
                                                    return processedOptionValue === formData.doctor_name;
                                                })}
                                                onChange={(selectedOption) => {
                                                    // Strip out 'Dr.' or 'dr.' from the selected value before updating formData
                                                    const processedValue = selectedOption.value.replace(/^(Dr\.|dr\.)\s*/, '');
                                                    setFormData({ ...formData, doctor_name: processedValue });
                                                }}
                                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                            />
                                            {errorMsg.doctor_name && <span className="text-danger">{errorMsg.doctor_name}</span>}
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
                                            <a className="btn btn-primary btn-md float-right mt-1 btn-multiple-state" onClick={handleSubmit}>Update</a>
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
                            {formData.patient_passport_photo.length > 0 ? (
                                formData.patient_passport_photo.map((file, index) => {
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
                                                    alt={`Passport ${index + 1}`}
                                                    className="img-fluid"
                                                    style={{ height: "auto", width: "100%" }}
                                                />
                                            )}
                                        </div>
                                    );
                                })
                            ) : (
                                <p>No passport photo available.</p>
                            )}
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
export default AppointmentEditCollapse;
