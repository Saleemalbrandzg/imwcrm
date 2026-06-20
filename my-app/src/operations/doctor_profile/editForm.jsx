import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { Formik, Field, Form, ErrorMessage } from "formik";
import http from "../../services/httpService";
import { doctorActions } from "../../store/doctor_profile";
import Select from 'react-select';
import JoditEditor from 'jodit-react';
import * as Yup from 'yup';

function DoctorEditCollapse({ data, doctor_id, hospital, department, isUpdate, setUpdated }) {
    const dispatch = useDispatch();
    const [editorData, setEditorData] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" });

    const doctor = useMemo(() => data.find(ele => ele.doctor_id === doctor_id) || {}, [data, doctor_id]);

    useEffect(() => {
        if (doctor.doctor_about) setEditorData(doctor.doctor_about);
    }, [doctor.doctor_about]);

    const departmentOptions = useMemo(() =>
        department.map(ele => ({ label: ele.department_name, value: ele.department_name })),
        [department]);

    const HospitalOptions = useMemo(() =>
        hospital.map(ele => ({ label: ele.hospital_name, value: ele.hospital_name })),
        [hospital]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            setAlert({ visible: true, message: response.data.message, type: response.status === 200 ? "success" : "warning" });
            if (response.status === 200) {
                setUpdated(true);
                dispatch(doctorActions.updateDoctor(obj));
            }
        } catch {
            setAlert({ visible: true, message: "An error occurred", type: "error" });
        }
    };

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

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
        enter: 'DIV',
    }), []);

    return (
        <div className="collapse" id="edit-doctor">
            <div className="card">
                <div className="card-body">
                    <h4 className="d-inline-block mb-3"></h4>
                    <button type="button" className="close" data-target="#edit-doctor" data-toggle="collapse" aria-expanded="true">
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <div className="separator mb-3 mt-2"></div>
                    <Formik
                        initialValues={{
                            doctor_name: doctor.doctor_name || '',
                            doctor_hospital: doctor.doctor_hospital || '',
                            doctor_speciality: doctor.doctor_speciality || '',
                            doctor_about: editorData || '',
                            department: doctor.department?.map(dep => ({ label: dep, value: dep })) || [],
                            doctor_mobile: doctor.doctor_mobile || '',
                            doctor_email: doctor.doctor_email || '',
                            doctor_experience: doctor.doctor_experience || '',
                            doctor_qualification: doctor.doctor_qualification || ""
                        }}
                        validationSchema={validationSchema}
                        enableReinitialize
                        onSubmit={async (values) => {
                            const formData = new FormData();
                            Object.keys(values).forEach(key => {
                                formData.append(key, key === 'department' ? JSON.stringify(values[key].map(dep => dep.value)) : values[key]);
                            });
                            await putData(`/doctor_profile/${doctor_id}`, formData);
                        }}
                    >
                        {({ values, setFieldValue }) => (
                            <Form encType="multipart/form-data">
                                <div className="row">
                                    <div className="col-12">
                                        <div className="form-row">
                                            <div className="col-sm-12 col-lg-4 form-group">
                                                <label htmlFor="">Doctor Name</label>
                                                <div className="input-group">
                                                    <div className="input-group-prepend">
                                                        <span className="input-group-text" id="basic-addon1">Dr.</span>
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
                                                <label htmlFor="">Hospital</label>
                                                <Select
                                                    styles={customStyles1}
                                                    options={HospitalOptions}
                                                    value={HospitalOptions.find(option => option.value === values.doctor_hospital)}
                                                    onChange={option => setFieldValue('doctor_hospital', option.value)}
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
                                                        id="profile-picture"
                                                        type="file"
                                                        name="doctor_pic"
                                                        onChange={(event) => {
                                                            // Set the field value with the selected file
                                                            setFieldValue('doctor_pic', event.currentTarget.files[0]);
                                                        }}
                                                    />
                                                    <label className="custom-file-label" htmlFor="profile-picture">
                                                        {typeof values.doctor_pic === 'string'
                                                            ? values.doctor_pic.split('/').pop()  // Extract file name from path
                                                            : values.doctor_pic
                                                                ? `${values.doctor_pic.name}`  // Show selected file name
                                                                : ".pdf .png .jpg"}
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="col-12 form-group">
                                                <label htmlFor="">Department</label>
                                                <Select
                                                    styles={customStyles1}
                                                    options={departmentOptions}
                                                    isMulti
                                                    value={values.department}
                                                    onChange={(selectedOptions) => setFieldValue('department', selectedOptions)}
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
                                            <div className="col-sm-12 form-group">
                                                <label>About Doctor</label>
                                                <JoditEditor
                                                    value={values.doctor_about} // Use Formik's value for the textarea
                                                    config={config}
                                                    tabIndex={1} // Tab index of textarea
                                                    onBlur={(newContent) => setFieldValue('doctor_about', newContent)} // Set the field value on blur
                                                    onChange={(content) => {
                                                        setFieldValue('doctor_about', content); // Update Formik's field value on change
                                                    }}
                                                />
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
                                        <div className="form-row">
                                            <div className="col-sm-12">
                                                <button type="submit" className="btn btn-primary float-right btn-multiple-state">Update</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
}
export default DoctorEditCollapse;