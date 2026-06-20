import React, { useEffect, useMemo, useState, useCallback } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { invitationActions } from '../../store/invitationSlice';
import Select from 'react-select';
import { Formik, Field, FieldArray, ErrorMessage } from "formik";
import Datetime from 'react-datetime';
import moment from 'moment';
import JoditEditor from 'jodit-react';
import pdfIcon from '../../assets/pdfImg/pdfIcon.png';
import imgIcon from '../../assets/pdfImg/imgIcon.png';

function InvitationEditCollapse({ onHandleSubmit, embassyNearIndia, lengthOfStay, invitation, relation, doctor, data1, unique_id, setUpdate }) {
    const [formData, setFormData] = useState({
        invetition_attendant: [{ attendant: '', relation: '', docs: [], passportNo: '' }],
        patient_hospital_id: '',
        invetition_hospital: "",
        invetition_date: "",
        doctor_name: "",
        invitationFor: "",
        invetition_paragraph: '',

        unique_id: '',
        patient_id: '',
        patient_name: '',
        patient_mobile: '',
        patient_email: '',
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
        lengthofstay: '',
        embassy: '',
        patient_address: '',
        patient_passport_number: '',
        patient_passport_photo: [],
        patient_visa_number: '',
        patient_visa_photo: []
    });
    const [gender, setGender] = useState([]);
    const [country, setCountry] = useState([]);
    const [department, setDepartment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [patientlist, setPatientlist] = useState([]);
    const [patientSel, setPatientsel] = useState('');
    const [errorMsg, setErrors] = useState({});
    const [passportCheck, setPassportCheck] = useState('No');
    const [visaCheck, setVisaCheck] = useState('No');

    const [passportPhotoChanged, setPassportPhotoChanged] = useState(false);
    const [visaPhotoChanged, setVisaPhotoChanged] = useState(false);

    const [isDoctorAvailable, setIsDoctorAvailable] = useState(true);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    // pdf handling starts*********************
    const isPdf = (type) => {
        return type === 'application/pdf';
    };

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

    const index = unique_id ? data1.findIndex((ele) => ele.unique_id === unique_id) : -1;
    const patient = index !== -1 ? data1[index] : null;
    const dispatch = useDispatch();

    useEffect(() => {
        if (unique_id) {
            const index = data1.findIndex((ele) => ele.unique_id === unique_id);
            const patient = index !== -1 ? data1[index] : null;
            if (patient) {
                setFormData({
                    invetition_attendant: patient.invetition_attendant || [{ attendant: '', relation: '', docs: [], passportNo: '' }],
                    patient_hospital_id: patient.patient_hospital_id || '',
                    invetition_hospital: patient.invetition_hospital || '',
                    invetition_date: patient.invetition_date ? new Date(patient.invetition_date).toLocaleDateString() : '',
                    doctor_name: patient.doctor_name || '',
                    invetition_paragraph: patient.invetition_paragraph || '',
                    unique_id: patient.unique_id || '',
                    patient_id: patient.patient_id || '',
                    patient_name: patient.patient_name || '',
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
                    assign_to: patient.assign_to || '',
                    patient_email: patient.patient_email || '',
                    patient_address: patient.patient_address || '',
                    embassy: patient.embassy || '',
                    lengthofstay: patient.lengthofstay || '',
                    patient_month: patient.patient_month || '',
                    patient_passport_number: patient.patient_passport_number || '',
                    patient_passport_photo: patient.patient_passport_photo || [],
                    patient_visa_number: patient.patient_visa_number || '',
                    patient_visa_photo: patient.patient_visa_photo || [],
                    invitationFor: patient.invitationFor || "",
                });

                // Check if doctor_name value matches any of the options
                const doctorMatch = doctor.some(option => option.doctor_name === formData.doctor_name);
                if (doctorMatch) {
                    setIsDoctorAvailable(true); // Show Select Dropdown
                } else {
                    setIsDoctorAvailable(false); // Show Input Field
                }
                setPatientsel(patient.patient_name);
                setSelectedDate(patient.invetition_date ? new Date(patient.invetition_date) : null);

                // Set "Passport-Check" to "No" by default if no passport data
                if (!patient.patient_passport_number && patient.patient_passport_photo.length === 0) {
                    setPassportCheck('No');
                } else {
                    setPassportCheck('Yes');
                }
                if (!patient.patient_visa_number && (patient.patient_visa_photo?.length === 0 || !patient.patient_visa_photo)) {
                    setVisaCheck('No');
                } else {
                    setVisaCheck('Yes');
                }
            }
        }
    }, [unique_id, data1]);

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
        enter: 'DIV',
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
        }
        if (name === 'patient_visa_photo') {
            setVisaPhotoChanged(true);
        }
    };

    const handlePassportChange = (event) => {
        setPassportCheck(event.target.value);
    };
    const handleVisaChange = (event) => {
        setVisaCheck(event.target.value);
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

    const fetchData = async (endpoints, setStates) => {
        try {
            const responses = await Promise.all(endpoints.map(endpoint => http.get(endpoint)));
            responses.forEach((response, index) => {
                setStates[index](response.data);
            });
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchData(
            ['/gender', '/country', '/department', '/patient_list', '/hospital'],
            [setGender, setCountry, setDepartment, (data) => setPatientlist(data.patientlist), setHospital]
        );
    }, []);

    //Starts:-
    // Relation Options
    const relationOptions = useMemo(() =>
        relation
            .map(ele => ({ label: ele.relation_name, value: ele.relation_name }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [relation]
    );

    // Doctor Options
    const doctorOptions = useMemo(() =>
        doctor
            .map(ele => ({ label: `Dr. ${ele.doctor_name}`, value: ele.doctor_name })) // UI shows "Dr." but value is clean
            .sort((a, b) => a.label.localeCompare(b.label)),
        [doctor]
    );

    // Gender Options
    const genderOptions = useMemo(() =>
        gender
            .map(ele => ({ label: ele.gender_name, value: ele.gender_name }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [gender]
    );

    // Invitation Options
    const invitationForOptions = useMemo(() =>
        invitation
            .map(ele => ({ label: ele, value: ele }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [invitation]
    );

    const lengthOfStayOptions = useMemo(() =>
        lengthOfStay
            .sort((a, b) => a.lengthOfStay.localeCompare(b.lengthOfStay))
            .map(ele => ({
                label: ele.lengthOfStay,
                value: ele.lengthOfStay
            })), [lengthOfStay]);

    const embassyOptions = useMemo(() =>
        embassyNearIndia
            .sort((a, b) => a.embassy.localeCompare(b.embassy))
            .map(ele => ({
                label: ele.embassy,
                value: ele.embassy
            })), [embassyNearIndia]);

    // Country Options
    const countryOptions = useMemo(() =>
        country
            .map(ele => ({ label: ele.country_name, value: ele.country_name }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [country]
    );

    // Patient Options
    const patientOptions = useMemo(() =>
        patientlist
            .map(ele => ({
                label: ele.patient_name,
                value: ele.patient_name,
                id: ele.unique_id,
                prn: ele.patient_id
            }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [patientlist]
    );

    // Hospital Options
    const hospitalOptions = useMemo(() =>
        hospital
            .filter(ele => ele.hospital_email?.[0]?.email !== '')
            .map(ele => ({ label: ele.hospital_name, value: ele.hospital_name }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [hospital]
    );

    // Department Options
    const departmentOptions = useMemo(() =>
        department
            .map(ele => ({ label: ele.department_name, value: ele.department_name }))
            .sort((a, b) => a.label.localeCompare(b.label)),
        [department]
    );

    const handleGenderSelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, patient_gender: selectedOption.value }));
        setErrors(prev => ({ ...prev, patient_gender: "" }));
    }, []);

    const handleInvitationForSelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, invitationFor: selectedOption.value }));
    }, []);

    const handleCountrySelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, patient_country: selectedOption.value }));
        setErrors(prev => ({ ...prev, patient_country: "" }));
    }, []);

    const handleDepartmentSelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, patient_department: selectedOption.value }));
        setErrors(prev => ({ ...prev, patient_department: "" }));
    }, []);

    const handleEmbassySelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, embassy: selectedOption.value }));
        setErrors(prevErrors => ({ ...prevErrors, "embassy": "" }));
    }, []);

    const handleLengthOfStaySelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, lengthofstay: selectedOption.value }));
        setErrors(prevErrors => ({ ...prevErrors, "lengthofstay": "" }));
    }, []);

    const handlePatientSelect = useCallback((selectedOption) => {
        setPatientsel(selectedOption.value);
        setID(selectedOption.id);
    }, []);

    const handleHospitalSelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, hospital_name: selectedOption.value }));
    }, []);
    //Ends:-

    const validateForm = () => {
        let errors = {};
        let isValid = true;

        if (!formData.patient_name) {
            errors.patient_name = "Patient name is required";
            isValid = false;
        }

        if (!formData.patient_mobile) {
            errors.patient_mobile = "Patient phone number is required";
            isValid = false;
        }

        if (!formData.patient_gender) {
            errors.patient_gender = "Gender is required";
            isValid = false;
        }

        if (!formData.patient_dob) {
            errors.patient_dob = "Date of Birth is required";
            isValid = false;
        }

        if (!formData.patient_country || !countryOptions.find(option => option.value === formData.patient_country)) {
            errors.patient_country = "Please select a valid country";
            isValid = false;
        }

        if (!formData.contact_person_name) {
            errors.contact_person_name = "Contact person name is required";
            isValid = false;
        }

        if (!formData.contact_person_mobile) {
            errors.contact_person_mobile = "Contact person number is required";
            isValid = false;
        }

        if (!formData.patient_department) {
            errors.patient_department = "Department is required";
            isValid = false;
        }

        if (!formData.patient_age) {
            errors.patient_age = "Age is required";
            isValid = false;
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
                console.error("Form submission failed. Please fill in all required fields.");
            }
        } else {
            swal("Oops", "Please Select Paient first!", "error");
        }
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj)
            if (response.status === 200) {
                setAlert({ visible: true, message: response.data.message, type: "success" });
                setUpdate(true);
                dispatch(invitationActions.updateInvitation(obj));
                // Collapse the form after successful submission
                // document.getElementById("edit-invitation").classList.remove("show");
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (patientSel) {

            // Check if a new date is selected, otherwise keep the existing date
            formData.invetition_date = selectedDate && moment(selectedDate).isValid()
                ? selectedDate.toISOString()
                : formData.invetition_date;

            const formDataToSend = new FormData();

            // Handle passport photo: New file or existing object
            if (passportCheck === 'Yes') {
                if (Array.isArray(formData.patient_passport_photo) && formData.patient_passport_photo.length > 0) {
                    formData.patient_passport_photo.forEach(file => {
                        if (file instanceof File) {
                            formDataToSend.append('patient_passport_photo', file);
                        } else {
                            formDataToSend.append('patient_passport_photo', JSON.stringify(file));
                        }
                    });
                }
            }

            // Handle visa photo: New file or existing object
            if (visaCheck === 'Yes') {
                if (Array.isArray(formData.patient_visa_photo) && formData.patient_visa_photo.length > 0) {
                    formData.patient_visa_photo.forEach(file => {
                        if (file instanceof File) {
                            formDataToSend.append('patient_visa_photo', file);
                        } else {
                            formDataToSend.append('patient_visa_photo', JSON.stringify(file));
                        }
                    });
                }
            }

            formDataToSend.append('invetition_hospital', formData.invetition_hospital);
            formDataToSend.append('invetition_date', formData.invetition_date);
            formDataToSend.append('patient_hospital_id', formData.patient_hospital_id);
            formDataToSend.append('unique_id', formData.unique_id);
            formDataToSend.append('patient_id', formData.patient_id);
            formDataToSend.append('patient_name', formData.patient_name);
            formDataToSend.append('patient_mobile', formData.patient_mobile);
            formDataToSend.append('patient_email', formData.patient_email);
            formDataToSend.append('patient_gender', formData.patient_gender);
            formDataToSend.append('patient_age', formData.patient_age);
            formDataToSend.append('patient_month', formData.patient_month);
            formDataToSend.append('patient_dob', formData.patient_dob);
            formDataToSend.append('patient_country', formData.patient_country);
            formDataToSend.append('contact_person_mobile', formData.contact_person_mobile);
            formDataToSend.append('contact_person_name', formData.contact_person_name);
            formDataToSend.append('patient_department', formData.patient_department);
            formDataToSend.append('patient_height', formData.patient_height);
            formDataToSend.append('patient_weight', formData.patient_weight);
            formDataToSend.append('assign_to', formData.assign_to);
            formDataToSend.append('patient_visa_number', formData.patient_visa_number);
            formDataToSend.append('patient_passport_number', formData.patient_passport_number);
            formDataToSend.append('patient_address', formData.patient_address);
            formDataToSend.append('lengthofstay', formData.lengthofstay);
            formDataToSend.append('embassy', formData.embassy);
            formDataToSend.append('doctor_name', formData.doctor_name);
            formDataToSend.append('invitationFor', formData.invitationFor);
            formDataToSend.append('invetition_paragraph', formData.invetition_paragraph);

            // Serialize the invetition_attendant array as a JSON string and append it
            formDataToSend.append('invetition_attendant', JSON.stringify(formData.invetition_attendant));

            // Append files to formDataToSend with unique keys for each attendant and file
            formData.invetition_attendant.forEach((attendant, index) => {
                if (Array.isArray(attendant.docs)) {
                    attendant.docs.forEach((doc, docIndex) => {
                        // Use unique key for each file by combining attendant index and doc index
                        formDataToSend.append(`attendant_${index}_doc_${docIndex}`, doc);
                    });
                }
            });
            putData(`/invitation/${unique_id}`, formDataToSend)
        } else {
            swal("Oops", "Please Select Paient first!", "error");
        }
    }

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
    const inputStyles = {
        width: '100%',
        boxSizing: 'border-box',
        appearance: 'none',
        WebkitAppearance: 'none', // Ensures consistent appearance on iOS Safari
        maxWidth: '100%',
    };
    return (
        // <!-- Row 2 -->
        <>
            <div className="collapse" id="edit-invitation">
                <div className="row">
                    <div className="col-12">
                        <div className="card mb-4">
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-5 mb-3">
                                        <h3>Select Patient</h3>
                                    </div>
                                    <div className="col-5 mb-3">
                                        <Select
                                            options={patientOptions}
                                            value={patientOptions.find(option => option.value === patientSel)}
                                            onChange={handlePatientSelect}
                                            isDisabled
                                        />
                                    </div>
                                    <div className="col-2">
                                        <button type="button" className="close" aria-label="Close" data-target="#edit-invitation" data-toggle="collapse" aria-expanded="true">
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
                                            {errorMsg.patient_name && <span className="text-danger">{errorMsg.patient_name}</span>}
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
                                            {errorMsg.patient_mobile && <span className="text-danger">{errorMsg.patient_mobile}</span>}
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
                                            {errorMsg.patient_gender && <span className="text-danger">{errorMsg.patient_gender}</span>}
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
                                            {errorMsg.patient_age && <span className="text-danger">{errorMsg.patient_age}</span>}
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
                                            <input type="date" style={inputStyles} className="form-control" name="patient_dob" value={formData.patient_dob} onChange={handleChange} disabled />
                                            {errorMsg.patient_dob && <span className="text-danger">{errorMsg.patient_dob}</span>}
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
                                            {errorMsg.patient_country && <span className="text-danger">{errorMsg.patient_country}</span>}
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
                                            {errorMsg.contact_person_name && <span className="text-danger">{errorMsg.contact_person_name}</span>}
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
                                            {errorMsg.contact_person_mobile && <span className="text-danger">{errorMsg.contact_person_mobile}</span>}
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
                                            {errorMsg.patient_department && <span className="text-danger">{errorMsg.patient_department}</span>}
                                        </div>
                                    </div>
                                    <hr />
                                </div>

                                <div className="row">
                                    <div className="col-sm-5">
                                        <p className="mb-0">
                                            <i className="fad fa-id-card mr-1"></i> Passport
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
                                                    disabled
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
                                                {/* {formData.patient_passport_photo.map((file, index) => {
                                                    // Determine if the file is a string (URL) or a File object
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
                                                    const isGoogleDriveLink = typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                    const link = isGoogleDriveLink ? photo.url : `${window.location.origin}/${photo.url || photo.url}`;
                                                    return (
                                                        <a key={index} href={link} target="_blank" rel="noopener noreferrer">
                                                            <img
                                                                src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                                                alt={`Passport Document ${index + 1}`}
                                                                width={80}
                                                                height={80}
                                                            />
                                                            <div className="mt-2">
                                                                <span>{photo.filename || ''}</span>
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
                                                    checked={visaCheck === 'Yes' || (formData.patient_visa_photo?.length > 0 && visaCheck !== 'No')}
                                                />
                                                <label className="custom-control-label" htmlFor="Visa-Yes">Yes</label>
                                            </div>
                                            <div className="custom-control custom-radio">
                                                <input
                                                    type="radio"
                                                    id="Visa-No"
                                                    name="Visa-Check"
                                                    className="custom-control-input"
                                                    value="No"
                                                    onChange={handleVisaChange}
                                                    checked={visaCheck === 'No'}
                                                    disabled
                                                />
                                                <label className="custom-control-label" htmlFor="Visa-No">No</label>
                                            </div>
                                        </div>
                                        {(visaCheck === 'Yes' || (formData.patient_visa_photo?.length > 0 && visaCheck !== 'No')) && (
                                            <>
                                                <div id="Visa-Show" className="input-group">
                                                    <div className="custom-file">
                                                        <input
                                                            name="patient_visa_photo"
                                                            className="custom-file-input"
                                                            type="file"
                                                            accept="image/png, image/gif, image/jpeg, application/pdf"
                                                            multiple
                                                            onChange={handleFileChange}
                                                            disabled
                                                        />
                                                        <label className="custom-file-label" htmlFor="inputGroupFile02">
                                                            {formData.patient_visa_photo?.length > 0 ?
                                                                `${formData.patient_visa_photo.length} files selected` :
                                                                ".pdf .png .jpg"}
                                                        </label>
                                                    </div>
                                                </div>
                                                {errorMsg.patient_visa_photo && (
                                                    <span className="text-danger">{errorMsg.patient_visa_photo}</span>
                                                )}
                                                <label className="font-weight-semibold my-3">Visa No:</label>
                                                <input
                                                    type="text"
                                                    name="patient_visa_number"
                                                    value={formData.patient_visa_number}
                                                    className="form-control"
                                                    placeholder=""
                                                    onChange={handleChange}
                                                    disabled
                                                />
                                                {errorMsg.patient_visa_number && (
                                                    <span className="text-danger">{errorMsg.patient_visa_number}</span>
                                                )}
                                            </>
                                        )}
                                    </div>
                                    <div className="col-sm-2 my-3 text-center">
                                        {formData.patient_visa_photo?.length > 0 && (
                                            <div className="image-container">
                                                {/* {formData.patient_visa_photo.map((file, index) => {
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
                                                                    alt={`Visa Preview ${index + 1}`}
                                                                    className="img-fluid"
                                                                    style={{ height: "auto", width: "100px" }}
                                                                />
                                                            )}
                                                        </div>
                                                    );
                                                })} */}
                                                {formData.patient_visa_photo.map((photo, index) => {
                                                    const isGoogleDriveLink = typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                    const link = isGoogleDriveLink ? photo.url : `${window.location.origin}/${photo.url || photo.url}`;
                                                    return (
                                                        <a key={index} href={link} target="_blank" rel="noopener noreferrer">
                                                            <img
                                                                src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                                                alt={`Visa Document ${index + 1}`}
                                                                width={80}
                                                                height={80}
                                                            />
                                                            <div className="mt-2">
                                                                <span>{photo.filename || ''}</span>
                                                            </div>
                                                        </a>
                                                    );
                                                })}
                                                {/* <a
                                                    href="#"
                                                    data-toggle="modal"
                                                    data-target="#document-visa-modal"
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
                                            <i className="far fa-hospital mr-1"></i> Patient Hospital ID
                                        </p>
                                    </div>
                                    <div className="col-sm-5">
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.patient_hospital_id}
                                            onChange={(e) => {
                                                setFormData(prevState => ({
                                                    ...prevState,
                                                    patient_hospital_id: e.target.value
                                                }));
                                                // setErrors(prevState => ({
                                                //     ...prevState,
                                                //     patient_hospital_id: ''
                                                // }));
                                            }}
                                            maxLength={20}
                                        />
                                        {/* {errorMsg.patient_hospital_id && <span className="text-danger">{errorMsg.patient_hospital_id}</span>} */}
                                    </div>
                                </div>
                                <hr />

                                <div className="row">
                                    <div className="col-sm-5">
                                        <p className="mb-0">
                                            Invitation For
                                        </p>
                                    </div>
                                    <div className="col-sm-5">
                                        <Select
                                            styles={customStyles1}
                                            options={invitationForOptions}
                                            value={invitationForOptions.find(option => option.value === formData.invitationFor)}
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
                                        invetition_hospital: formData.invetition_hospital,
                                        invetition_date: formData.invetition_date,
                                        embassy: formData.embassy,
                                        lengthofstay: formData.lengthofstay,
                                        doctor_name: formData.doctor_name,
                                        invetition_attendant: formData.invetition_attendant
                                    }}
                                    enableReinitialize
                                    onSubmit={(values) => {
                                        onHandleSubmit({
                                            ...formData,
                                            invetition_hospital: values.invetition_hospital,
                                            invetition_date: values.invetition_date,
                                            embassy: values.embassy,
                                            lengthofstay: values.lengthofstay,
                                            doctor_name: values.doctor_name,
                                            invetition_attendant: values.invetition_attendant
                                        });
                                    }}
                                >
                                    {({ values, setFieldValue }) => {
                                        useEffect(() => {
                                            setFormData(prevState => ({
                                                ...prevState,
                                                invetition_hospital: values.invetition_hospital,
                                                invetition_date: values.invetition_date,
                                                embassy: values.embassy,
                                                lengthofstay: values.lengthofstay,
                                                doctor_name: values.doctor_name,
                                                invetition_attendant: values.invetition_attendant,
                                            }));
                                        }, [values]);
                                        return (
                                            <form>
                                                <div className="form-row">
                                                    <div className="col-sm-12 col-lg-4 form-group">
                                                        <label>Select Doctor</label>
                                                        <Field name="doctor_name">
                                                            {({ field }) => (
                                                                <Select
                                                                    styles={customStyles1}
                                                                    options={doctorOptions}
                                                                    value={doctorOptions.find(option => option.value === values.doctor_name)}
                                                                    onChange={(selectedOption) => {
                                                                        setFieldValue('doctor_name', selectedOption.value);
                                                                    }}
                                                                    menuPortalTarget={document.body}
                                                                    menuPosition="fixed"
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>
                                                    <div className="col-sm-12 col-lg-4 form-group">
                                                        <label>Select Hospital</label>
                                                        <Field name="invetition_hospital">
                                                            {({ field }) => (
                                                                <Select
                                                                    styles={customStyles1}
                                                                    options={hospitalOptions}
                                                                    value={hospitalOptions.find(option => option.value === field.value)}
                                                                    onChange={(selectedOption) => {
                                                                        setFieldValue('invetition_hospital', selectedOption.value);
                                                                    }}
                                                                    menuPortalTarget={document.body}
                                                                    menuPosition="fixed"
                                                                    isDisabled
                                                                />
                                                            )}
                                                        </Field>
                                                    </div>

                                                    <div className="col-sm-12 col-lg-4 form-group">
                                                        <label>Date Of Travel</label>
                                                        <Datetime
                                                            value={selectedDate}
                                                            onChange={setSelectedDate}
                                                            dateFormat="DD-MMM-YYYY"
                                                            timeFormat="hh:mm A"
                                                            inputProps={{ placeholder: 'Select Date and Time', value: selectedDate ? moment(selectedDate).format('DD-MMM-YYYY') : '' }}
                                                            isValidDate={(current) => current.isSameOrAfter(moment().startOf('day'))}
                                                        />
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
                                                                        value={values.embassy ? embassyOptions.find(option => option.value === values.embassy) : null}
                                                                        onChange={(selectedOption) => {
                                                                            setFieldValue('embassy', selectedOption.value);
                                                                            setFormData(prevState => ({
                                                                                ...prevState,
                                                                                embassy: selectedOption.value
                                                                            }));
                                                                            setErrors(prevState => ({
                                                                                ...prevState,
                                                                                embassy: ''
                                                                            }));
                                                                        }}
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="fixed"
                                                                    />
                                                                    {errorMsg.embassy && <span className="text-danger">{errorMsg.embassy}</span>}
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
                                                                        value={values.lengthofstay ? lengthOfStayOptions.find(option => option.value === values.lengthofstay) : null}
                                                                        onChange={(selectedOption) => {
                                                                            setFieldValue('lengthofstay', selectedOption.value);
                                                                            setFormData(prevState => ({
                                                                                ...prevState,
                                                                                lengthofstay: selectedOption.value
                                                                            }));
                                                                            setErrors(prevState => ({
                                                                                ...prevState,
                                                                                lengthofstay: ''
                                                                            }));
                                                                        }}
                                                                        menuPortalTarget={document.body}
                                                                        menuPosition="fixed"
                                                                    />
                                                                    {errorMsg.lengthofstay && <span className="text-danger">{errorMsg.lengthofstay}</span>}
                                                                </>
                                                            )}
                                                        </Field>
                                                    </div>
                                                </div>
                                                <hr />


                                                <FieldArray name="invetition_attendant">
                                                    {({ push, remove }) => (
                                                        <div>
                                                            {values.invetition_attendant.map((attendee, index) => (
                                                                <div className="form-row mb-3" key={index}>
                                                                    <div className="col-sm-12 col-lg-3 form-group">
                                                                        <label>Attendant {index + 1}</label>
                                                                        <div className="input-group">
                                                                            <Field
                                                                                type="text"
                                                                                name={`invetition_attendant.${index}.attendant`}
                                                                                className="form-control"
                                                                                value={attendee.attendant}
                                                                                onChange={(e) => {
                                                                                    setFieldValue(`invetition_attendant.${index}.attendant`, e.target.value);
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
                                                                                    value={relationOptions.find(option => option.value === field.value)}
                                                                                    onChange={(selectedOption) => {
                                                                                        setFieldValue(`invetition_attendant.${index}.relation`, selectedOption.value);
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
                                                                                value={attendee.passportNo}
                                                                                onChange={(e) => {
                                                                                    setFieldValue(`invetition_attendant.${index}.passportNo`, e.target.value);
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-sm-12 col-lg-3 form-group">
                                                                        <label>Attendant Passport</label>
                                                                        <div id="Passport-Show" className="input-group">
                                                                            <div className="custom-file">
                                                                                <input
                                                                                    name={`invetition_attendant.${index}.docs`}
                                                                                    className="custom-file-input"
                                                                                    type="file"
                                                                                    accept="image/png, image/gif, image/jpeg, application/pdf"
                                                                                    multiple
                                                                                    onChange={(e) => {
                                                                                        const files = Array.from(e.currentTarget.files);
                                                                                        setFieldValue(`invetition_attendant.${index}.docs`, files);
                                                                                    }}
                                                                                />
                                                                                <label className="custom-file-label" htmlFor="inputGroupFile02">
                                                                                    {values.invetition_attendant[index].docs.length > 0
                                                                                        ? `${values.invetition_attendant[index].docs.length} files`
                                                                                        : ".pdf .png .jpg"}
                                                                                </label>
                                                                            </div>
                                                                            {/* {values.invetition_attendant[index].docs.length > 0 &&
                                                                                <a
                                                                                    href="javascript:void(0);"
                                                                                    className="btn btn-view btn-xs m-1"
                                                                                    data-toggle="modal"
                                                                                    data-target="#document-attendant-modal"
                                                                                >
                                                                                    <i className="fad fa-eye"></i>
                                                                                </a>} */}
                                                                            {values.invetition_attendant[index].docs.length > 0 && (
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
                                                                                        {values.invetition_attendant[index].docs.map((photo, docIndex) => {
                                                                                            const isGoogleDriveLink =
                                                                                                typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                                                            const link = isGoogleDriveLink
                                                                                                ? photo.url
                                                                                                : `${window.location.origin}/${photo.url || photo.url}`;
                                                                                            const isPdfType = photo.type && photo.type.includes('pdf');

                                                                                            return (
                                                                                                <a
                                                                                                    key={docIndex}
                                                                                                    href={link}
                                                                                                    target="_blank"
                                                                                                    rel="noopener noreferrer"
                                                                                                    className="d-inline-block text-center m-1"
                                                                                                >
                                                                                                    <img
                                                                                                        src={isPdfType ? pdfIcon : imgIcon}
                                                                                                        alt={`Document ${docIndex + 1}`}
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
                                                            ))}
                                                            <button
                                                                type="button"
                                                                onClick={() => push({ attendant: '', relation: '', docs: [] })}
                                                                className="btn"
                                                            >
                                                                <i className="fas fa-plus"></i> Add Attendant
                                                            </button>
                                                        </div>
                                                    )}
                                                </FieldArray>
                                            </form>
                                        )
                                    }}
                                </Formik>
                                {/* <!-- Invitation Formik Form Ends--> */}
                                <hr />
                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <JoditEditor
                                            value={formData.invetition_paragraph} // Use formData state for paragraph content
                                            config={config}
                                            tabIndex={1} // tabIndex of textarea
                                            onBlur={newContent => setFormData({ ...formData, invetition_paragraph: newContent })} // Update state on blur
                                            onChange={(content) => {
                                                setFormData({ ...formData, addfaq_invetition_paragraphanswer: content });
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        {alert.visible && (
                                            <div
                                                className={`alert alert-${alert.type === "success" ? "success" : alert.type === "warning" ? "warning" : "danger"} alert-dismissible fade show mt-2`}
                                                role="alert"
                                            >
                                                <strong className="mr-1">
                                                    {alert.type === "success" ? (
                                                        <>
                                                            <i className="fas fa-check-circle"></i> Success!
                                                        </>
                                                    ) : alert.type === "warning" ? (
                                                        <>
                                                            <i className="fas fa-exclamation-triangle"></i> Warning!
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-exclamation-circle"></i> Error!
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
                                        <a className="btn btn-primary btn-md float-right mt-1 btn-multiple-state" onClick={handleSubmit}>Update</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upload Passport Modal Starts */}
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
            {/* <div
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
                            <h5 className="modal-title" id="document-modal-label">Attendant Passport</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>

                        <div className="modal-body">
                            {formData.invetition_attendant?.map((attendant, aIndex) => (
                                <div key={aIndex}>
                                    <h6>Attendant {aIndex + 1}: {attendant.attendant}</h6>
                                    {attendant.docs?.length > 0 ? (
                                        attendant.docs.map((file, fIndex) => {
                                            const isFileString = typeof file === 'string';
                                            const fileURL = isFileString
                                                ? `${window.location.origin}/${file}`
                                                : URL.createObjectURL(file);
                                            const isPDF = isFileString
                                                ? file.endsWith('.pdf')
                                                : file.type === 'application/pdf';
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
                                                            alt={`Attendant ${aIndex + 1} Document ${fIndex + 1}`}
                                                            className="img-fluid"
                                                            style={{ height: 'auto', width: '100%' }}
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
                            <button type="button" className="btn btn-primary" data-dismiss="modal">Okay</button>
                        </div>
                    </div>
                </div>
            </div> */}
            {/* Upload Attendant Passport Modal Ends */}
        </>
    );
}

export default InvitationEditCollapse;
