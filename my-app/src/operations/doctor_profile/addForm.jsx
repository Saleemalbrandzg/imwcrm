import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { doctorActions } from "../../store/doctor_profile";
import Select from 'react-select';
import JoditEditor from 'jodit-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

function DoctorCollapse({ doctor, hospital, department, setUpdated }) {
    const dispatch = useDispatch();
    const [country, setCountry] = useState([]);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

    useEffect(() => {
        (async () => {
            try {
                const { data } = await http.get("/country");
                setCountry(data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })();
    }, []);

    const departmentOptions = useMemo(() =>
        department.map(ele => ({ label: ele.department_name, value: ele.department_name })),
        [department]);

    const hospitalOptions = useMemo(() =>
        hospital.map(ele => ({ label: ele.hospital_name, value: ele.hospital_name })),
        [hospital]);

    const customStyles1 = useMemo(() => ({
        control: (provided) => ({ ...provided, border: '1px solid #ccc', boxShadow: 'none' }),
        menu: (provided) => ({ ...provided, marginTop: 0, borderRadius: 0, border: '1px solid #ccc', boxShadow: 'none' }),
        menuList: (provided) => ({ ...provided, padding: 0 }),
        option: (provided, state) => ({ ...provided, backgroundColor: state.isFocused ? '#009788' : '#fff', color: '#333' }),
    }), []);

    const validationSchema = Yup.object({
        doctor_name: Yup.string()
            .required("Doctor's Name is Required")
            .matches(/^(?!Dr\.|dr\.)[A-Z][a-zA-Z.-]*(\s[A-Z][a-zA-Z.-]*)*$/,
                "The name cannot start with 'Dr.' or 'dr.' and must have capitalized words.")
            .max(50, "The length should be less than 50 characters"),
        doctor_hospital: Yup.string().required("Doctor's Hospital is Required"),
        doctor_mobile: Yup.string()
            .matches(/^\+?[0-9]*$/, "Only numbers & optional country code")
            .test('starts-with-plus', "Must start with a country code (e.g., +1)", val => !val || val.charAt(0) === '+')
            .max(20, "Max 20 digits"),
        doctor_email: Yup.string()
            .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Not a valid email")
            .max(50, "Email should be less than 50 characters"),
    });

    const initialValues = useMemo(() => ({
        doctor_name: '',
        doctor_hospital: '',
        doctor_pic: '',
        doctor_speciality: '',
        doctor_signature: '',
        doctor_about: '',
        department: [],
        doctor_mobile: '',
        doctor_email: '',
        doctor_experience: '',
        doctor_qualification: '',
    }), []);

    const handleSubmit = useCallback(async (values, { resetForm }) => {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
            formData.append(key, key === "department" ? JSON.stringify(value.map(v => v.value)) : value);
        });

        try {
            const { status, data } = await http.post("/doctor_profile", formData);
            if (status === 200) {
                setAlert({ visible: true, message: data.message, type: "success" });
                dispatch(doctorActions.addDoctor(values));
                setUpdated(true);
                resetForm();
            } else {
                setAlert({ visible: true, message: data.message, type: "warning" });
            }
        } catch (ex) {
            setAlert({ visible: true, message: ex.response?.data?.message || "Error occurred", type: "error" });
        }
    }, [dispatch, setUpdated]);

    const config = useMemo(() => ({
        readonly: false,
        height: 400,
        toolbarSticky: false,
        statusbar: false,
        placeholder: '',
        style: {
            fontFamily: '"Noto Serif", serif',
        },
        enter: 'DIV',
    }), []);

    return (
        <div className="collapse" id="doctor">
            <div className="card mb-4">
                <div className="card-body">
                    <h4 className="d-inline-block mb-3"></h4>
                    <button type="button" className="close" data-target="#doctor" data-toggle="collapse" aria-expanded="true">
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <div className="separator mb-3 mt-2"></div>

                    <Formik
                        initialValues={initialValues}
                        validationSchema={validationSchema}
                        onSubmit={handleSubmit}
                    >
                        {({ setFieldValue, values }) => (
                            <Form encType="multipart/form-data">
                                <div className="row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Doctor Name</label>
                                        <div className="input-group">
                                            <div className="input-group-prepend">
                                                <span className="input-group-text">Dr.</span>
                                            </div>
                                            <Field
                                                type="text"
                                                name="doctor_name"
                                                className="form-control"
                                                maxLength={50}
                                            />
                                        </div>
                                        <ErrorMessage name="doctor_name" component="span" className="text-danger" />
                                    </div>

                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Hospital</label>
                                        <Select
                                            styles={customStyles1}
                                            options={hospitalOptions}
                                            value={hospitalOptions.find(opt => opt.value === values.doctor_hospital) || null}
                                            onChange={opt => setFieldValue('doctor_hospital', opt.value)}
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                        />
                                        <ErrorMessage name="doctor_hospital" component="span" className="text-danger" />
                                    </div>

                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Doctor Picture</label>
                                        <div className="custom-file">
                                            <input
                                                className="custom-file-input"
                                                type="file"
                                                name="doctor_pic"
                                                onChange={e => setFieldValue('doctor_pic', e.currentTarget.files[0])}
                                            />
                                            <label className="custom-file-label">
                                                {values.doctor_pic ? values.doctor_pic.name : ".pdf .png .jpg"}
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <label>Department</label>
                                        <Select
                                            styles={customStyles1}
                                            options={departmentOptions}
                                            isMulti
                                            value={values.department}
                                            onChange={opt => setFieldValue('department', opt)}
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                            placeholder="Select Multiple Department..."
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Mobile Number</label>
                                        <Field
                                            type="text"
                                            name="doctor_mobile"
                                            className="form-control"
                                            maxLength={20}
                                        />
                                        <ErrorMessage name="doctor_mobile" component="span" className="text-danger" />
                                    </div>

                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Email</label>
                                        <Field
                                            type="email"
                                            name="doctor_email"
                                            className="form-control"
                                            maxLength={50}
                                        />
                                        <ErrorMessage name="doctor_email" component="span" className="text-danger" />
                                    </div>
                                    <div className="col-sm-12 col-lg-4 form-group">
                                        <label>Experience</label>
                                        <Field
                                            type="number"
                                            name="doctor_experience"
                                            className="form-control"
                                            min="0"
                                            onInput={(e) => {
                                                if (e.target.value.length > 2) {
                                                    e.target.value = e.target.value.slice(0, 2); // Limit input to 2 digits
                                                }
                                            }}
                                            onKeyPress={(e) => {
                                                if (e.key === '-' || e.key === '+' || e.key === 'e') {
                                                    e.preventDefault(); // Prevent entering negative signs or other invalid characters
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <label>Qualification</label>
                                        <Field
                                            type="text"
                                            name="doctor_qualification"
                                            className="form-control"
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <label>Speciality</label>
                                        <Field
                                            as="textarea"
                                            name="doctor_speciality"
                                            className="form-control"
                                            rows="5"
                                            cols="10"
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <label>Doctor About</label>
                                        <JoditEditor value={values.doctor_about} onChange={val => setFieldValue('doctor_about', val)} config={config} />
                                    </div>
                                    <div className="col-12 form-group">
                                        {alert.visible && (
                                            <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
                                                <strong className="mr-1">
                                                    {alert.type === "success" ? (
                                                        <>
                                                            <i className="fas fa-check-circle"></i> Success!
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i class="fas fa-exclamation-circle"></i> Error!
                                                        </>
                                                    )}
                                                </strong> {alert.message}
                                                <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary float-right btn-multiple-state">Submit</button>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
}

export default DoctorCollapse;
