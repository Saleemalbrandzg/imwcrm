import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { invitationActions } from '../../store/invitationSlice';
import Select from 'react-select';
import { Formik, Field, FieldArray, ErrorMessage } from "formik";

function Collapse({ onHandleSubmit }) {
    const [formData, setFormData] = useState({
        invetition_attendant: [{ attendant: '', relation: '', docs: '' }],
        invetition_hospital: "",
        invetition_date: "",
        // Add initial values for other fields
        patient_name: '',
        patient_mobile: '',
        patient_gender: '',
        patient_age: '',
        patient_month: '',
        patient_dob: '',
        patient_country: '',
        contact_person_mobile: '',
        contact_person_name: '',
        patient_department: '',
        contactCode: '',
        mobileCode: '',
    });

    const [data, setData] = useState([]);
    const [gender, setGender] = useState([]);
    const [country, setCountry] = useState([]);
    const [department, setDepartment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [patientlist, setPatientlist] = useState([]);
    const [patientSel, setPatientsel] = useState('');
    const [patientID, setID] = useState('');

    const index = patientID ? patientlist.findIndex((ele) => ele.unique_id === patientID) : -1;
    const patient = index !== -1 ? patientlist[index] : null;
    const dispatch = useDispatch();

    useEffect(() => {
        if (patientID) {
            // Initialize form data with default values or values from props
            const initialFormData = {
                unique_id: patient.unique_id || '',
                patient_name: patient.patient_name || '',
                patient_mobile: patient.patient_mobile || '',
                patient_gender: patient.patient_gender || '',
                patient_dob: patient.patient_dob || '',
                patient_country: patient.patient_country || '',
                contact_person_mobile: patient.contact_person_mobile || '',
                contact_person_name: patient.contact_person_name || '',
                patient_department: patient.patient_department || '',
                contactCode: patient.contactCode || '',
                mobileCode: patient.mobileCode || '',
                patient_age: patient.patient_age || '',
                patient_month: patient.patient_month || '',
            };

            // Update form data for mobile and contact person mobile
            const updatedFormData = {
                ...initialFormData,
                patient_mobile: (patient.patient_mobile || '').slice(-10),
                contact_person_mobile: (patient.contact_person_mobile || '').slice(-10),
            };

            // Set form data with updated values
            setFormData(updatedFormData);
        }
    }, [patientID]);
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

    const fetchedData = async () => {
        try {
            const response = await http.get('/assign_to');
            const { data } = response;
            setData(data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData1 = async () => {
        try {
            const response = await http.get("/gender");
            const { data } = response;
            setGender(data)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData2 = async () => {
        try {
            const response = await http.get("/country");
            const { data } = response;
            setCountry(data)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData3 = async () => {
        try {
            const response = await http.get("/department");
            const { data } = response;
            setDepartment(data)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData4 = async () => {
        try {
            const response = await http.get("/patient_list");
            const { data } = response;
            setPatientlist(data.patientlist);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData5 = async () => {
        try {
            const response = await http.get('/hospital');
            const { data } = response;
            setHospital(data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchedData();
        fetchedData1();
        fetchedData2();
        fetchedData3();
        fetchedData4();
        fetchedData5();
    }, []);

    // Gender Select...
    const handleGenderSelect = (selectedOption) => {
        setFormData({ ...formData, patient_gender: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "patient_gender": "", // Clear error on change
        }));
    };

    const genderOptions = gender.map(ele => ({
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

    const countryOptions = country.map(country => ({
        label: country.country_name,
        value: country.country_name
    }));

    // Country_code Select...
    const handleCodeSelect = (selectedOption) => {
        setFormData({ ...formData, mobileCode: selectedOption.value });
    };
    const handleCode1Select = (selectedOption) => {
        setFormData({ ...formData, contactCode: selectedOption.value });
    };
    const codeOptions = country.map(country => ({
        label: country.country_code,
        value: country.country_code
    }));
    const code1Options = country.map(country => ({
        label: country.country_code,
        value: country.country_code
    }));

    const handlePatientSelect = (selectedOption) => {
        setPatientsel(selectedOption.value);
        setID(selectedOption.id);
    };
    const patientOptions = patientlist.map(ele => ({
        label: ele.patient_name,
        value: ele.patient_name,
        id: ele.unique_id
    }));

    const handleHospitalSelect = (selectedOption) => {
        setFormData({ ...formData, hospital_name: selectedOption.value });
    };
    const hospitalOptions = hospital.map(ele => ({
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

    const departmentOptions = department.map(ele => ({
        label: ele.department_name,
        value: ele.department_name
    }));

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(invitationActions.addInvitation(obj));
                // Collapse the form after successful submission
                document.getElementById("invitation").classList.remove("show");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response.data.message, "error");
        }
    }

    const handleSubmit = async (formikData) => {
        // e.preventDefault();

        const combinedData = {
            ...formData,
            ...formikData,
            invetition_attendant: formikData.invetition_attendant.map(item => ({
                attendant: item.attendant,
                relation: item.relation,
                docs: item.docs
            }))
        };

        console.log("combinedData", combinedData);

        // if (patientSel) {
        //     const currentDate = new Date();
        //     formData.doctor_date = currentDate;

        //     postData("/appointment", formData)
        // } else {
        //     swal("Oops", "Please Select Paient first!", "error");
        // }
    }
    const inputStyles = {
        width: '100%',
        boxSizing: 'border-box',
        appearance: 'none',
        WebkitAppearance: 'none', // Ensures consistent appearance on iOS Safari
        maxWidth: '100%',
    };
    return (
        <Formik
            initialValues={formData}
            onSubmit={(values, { setSubmitting }) => {
                handleSubmit(values);
                setSubmitting(false);
            }}
            handleChange={handleChange}
            validate={(values) => {
                let errors = {};
                if (!values.patient_name) {
                    errors.patient_name = "Patient name is required";
                }
                if (!values.patient_mobile) {
                    errors.patient_mobile = "Patient phone number is required";
                }
                if (!values.patient_gender) {
                    errors.patient_gender = "Gender is required";
                }
                if (!values.patient_dob) {
                    errors.patient_dob = "Date of Birth is required";
                }
                if (!values.patient_country || !countryOptions.find(option => option.value === values.patient_country)) {
                    errors.patient_country = "Please select a valid country";
                }
                if (!values.contact_person_name) {
                    errors.contact_person_name = "Contact person name is required";
                }
                if (!values.contact_person_mobile) {
                    errors.contact_person_mobile = "Contact person number is required";
                }
                if (!values.patient_department) {
                    errors.patient_department = "Department is required";
                }
                if (!values.patient_age) {
                    errors.patient_age = "Age is required";
                }
                return errors;
            }}
        >
            {({ values, handleChange, handleSubmit, isSubmitting, errors }) => (
                <form onSubmit={handleSubmit}>
                    <div className="collapse" id="invitation">
                        <div className="row">
                            <div className="col-12">
                                <div className="card mb-4">
                                    <div className="card-body">
                                        {/* Your form components here */}
                                        {/* Patient selection */}
                                        <div className="row">
                                            <div className="col-5 mb-3">
                                                <h3>Select Patient</h3>
                                            </div>
                                            <div className="col-7 col-lg-5 mb-3">
                                                <Select
                                                    options={patientOptions}
                                                    value={patientOptions.find(option => option.value === patientSel)}
                                                    onChange={handlePatientSelect}
                                                />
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
                                                        <i className="far fa-id-card mr-1"></i> Patient Name
                                                    </p>
                                                </div>
                                                <div className="col-sm-5">
                                                    <Field
                                                        type="text"
                                                        className="form-control"
                                                        name="patient_name"
                                                        placeholder="Juan Ismail"
                                                        value={formData.patient_name}
                                                        onChange={handleChange}
                                                    />
                                                    {errors.patient_name && <span className="text-danger">{errors.patient_name}</span>}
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
                                                        <div className="input-group-prepend">
                                                            <Select
                                                                options={codeOptions}
                                                                value={codeOptions.find(option => option.value === values.mobileCode)}
                                                                onChange={handleCodeSelect}
                                                            />
                                                        </div>
                                                        <Field type="text" className="form-control" value={formData.patient_mobile}
                                                            onChange={handleChange} name="patient_mobile" placeholder="9919898989" />
                                                    </div>
                                                    {errors.patient_mobile && <span className="text-danger">{errors.patient_mobile}</span>}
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
                                                        value={genderOptions.find(option => option.value === values.patient_gender) || ''}
                                                        onChange={handleGenderSelect}
                                                    />
                                                    {errors.patient_gender && <span className="text-danger">{errors.patient_gender}</span>}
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
                                                    <label htmlFor="">YY</label>
                                                    <Field type="number" className="form-control" name="patient_age" value={formData.patient_age}
                                                            onChange={handleChange} placeholder="25" />
                                                    {errors.patient_age && <span className="text-danger">{errors.patient_age}</span>}
                                                </div>
                                                <div className="col-sm-2 col-6">
                                                    <label htmlFor="">MM</label>
                                                    <Field type="number" className="form-control" name="patient_month" value={formData.patient_month}
                                                            onChange={handleChange} placeholder="5" />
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
                                                    <Field type="date" style={inputStyles} className="form-control" name="patient_dob" value={formData.patient_dob}
                                                            onChange={handleChange}/>
                                                    {errors.patient_dob && <span className="text-danger">{errors.patient_dob}</span>}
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
                                                        value={countryOptions.find(option => option.value === values.patient_country)}
                                                        onChange={handleCountrySelect}
                                                    />
                                                    {errors.patient_country && <span className="text-danger">{errors.patient_country}</span>}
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
                                                    <Field className="form-control" name="contact_person_name" value={formData.contact_person_name}
                                                            onChange={handleChange}/>
                                                    {errors.contact_person_name && <span className="text-danger">{errors.contact_person_name}</span>}
                                                </div>
                                                <div className="col-sm-5">
                                                    <p className="mb-0">
                                                        <i className="far fa-phone-volume mr-1"></i> Contact Person Number
                                                    </p>
                                                </div>
                                                <div className="col-sm-5 mt-1">
                                                    <div className="input-group">
                                                        <div className="input-group-prepend">
                                                            <Select
                                                                options={code1Options}
                                                                value={code1Options.find(option => option.value === values.contactCode)}
                                                                onChange={handleCode1Select}
                                                            />
                                                        </div>
                                                        <Field type="text" className="form-control" name="contact_person_mobile" value={formData.contact_person_mobile}
                                                            onChange={handleChange}/>
                                                    </div>
                                                    {errors.contact_person_mobile && <span className="text-danger">{errors.contact_person_mobile}</span>}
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
                                                        value={departmentOptions.find(option => option.value === values.patient_department)}
                                                        onChange={handleDepartmentSelect}
                                                    />
                                                    {errors.patient_department && <span className="text-danger">{errors.patient_department}</span>}
                                                </div>
                                                <div className="col-sm-12">
                                                    {/* <a className="btn btn-primary btn-sm float-right mt-1" onClick={handleUpdate}>Update</a> */}
                                                </div>
                                            </div>
                                            <hr />
                                            {/* Rest of the fields */}
                                            <hr />
                                            {/* Invitation Form */}
                                            <h5 className="font-weight-bold">Invitation</h5>
                                            <hr />
                                            <div className="row">
                                                <div className="col-6">
                                                    <label>Date Of Travel</label>
                                                    <div className="input-group date" data-date-format="dd-M-yyyy">
                                                        <Field type="text" className="form-control" name="doctor_date" />
                                                        <span className="input-group-text input-group-append input-group-addon">
                                                            <i className="fal fa-calendar-alt"></i>
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <label>Select Hospital</label>
                                                    <Select
                                                        options={hospitalOptions}
                                                        value={hospitalOptions.find(option => option.value === values.hospital_name)}
                                                        onChange={handleHospitalSelect}
                                                    />
                                                </div>
                                            </div>
                                            <hr />

                                        </div>

                                        {/* Attendant Form */}
                                        <FieldArray name="invetition_attendant">
                                            {({ push, remove }) => (
                                                <div>
                                                    {values.invetition_attendant.map((attendee, index) => (
                                                        <div className="row mb-3" key={index}>
                                                            <div className="col-4">
                                                                <label>Attendant {index + 1}</label>
                                                                <div className="input-group">
                                                                    <Field
                                                                        type="text"
                                                                        name={`invetition_attendant.${index}.attendant`}
                                                                        className="form-control"
                                                                        placeholder=""
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="col-4">
                                                                <label>Relation</label>
                                                                <div className="input-group">
                                                                    <Field
                                                                        type="text"
                                                                        name={`invetition_attendant.${index}.relation`}
                                                                        className="form-control"
                                                                        placeholder=""
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="col-4">
                                                                <label>Upload Docs</label>
                                                                <div className="input-group">
                                                                    <Field
                                                                        type="file"
                                                                        name={`invetition_attendant.${index}.docs`}
                                                                        className="form-control"
                                                                        placeholder=""
                                                                    />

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
                                                            {/* Rest of the fields */}
                                                        </div>
                                                    ))}
                                                    <a type="button" onClick={() => push({ attendant: '', relation: '', docs: '' })} className="btn">
                                                        <i className="fas fa-plus"></i>
                                                    </a>
                                                </div>
                                            )}
                                        </FieldArray>
                                        <div className="float-right">
                                            <button type="submit" className="btn btn-primary mt-3" disabled={isSubmitting}>
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            )}
        </Formik>
    );
}

export default Collapse;