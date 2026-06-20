import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { Formik, Field, FieldArray, ErrorMessage } from "formik";
import * as yup from "yup";
import { hospitalActions } from "../../store/hospitalSlice";
import Select from "react-select";

const validationSchema = yup.object().shape({
  hospital_name: yup.string()
    .required("Hospital name is required.")
    .matches(/^[a-zA-Z0-9,-\s!@#$%^&*()_+=[\]{}|\\;:'",.<>/?`~-]*$/,
      "Only letters, numbers, spaces, hyphens, and special characters are allowed.")
    .max(50, "Hospital name must be less than 50 characters long."),

  hospital_address: yup.string(),

  hospital_email: yup.array().of(
    yup.object().shape({
      email: yup.string()
        .email("Invalid Email Address")
        .required("Email is required.")
        .max(50, "Email must be less than 50 characters."),
      email_type: yup.string(),
    })
  ).required("At least one email is required."),

  hospital_mobile: yup.array().of(
    yup.object().shape({
      mobile: yup.string()
        .matches(/^\+[0-9]+$/, "Phone Number must start with '+' followed by numbers")
        .max(20, "Phone Number must be less than 20 digits") // This includes the '+'
    })
  ),

  hospital_website: yup.string().url("Invalid URL"),

  hospital_contact: yup.string()
    .matches(/^\+[0-9]+$/, "Phone Number must start with '+' followed by numbers")
    .max(20, "Phone Number must be less than 20 digits") // This includes the '+'
});

function EditHospitalCollapse({ data, hospital_id }) {
  const dispatch = useDispatch();
  const emailType = ["Appointment", "Invitation", "Online Consultation", "Pick & Drop", "Report"];
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [initialValues, setInitialValues] = useState({
    hospital_id: "",
    hospital_name: "",
    hospital_address: "",
    hospital_email: [{ email: "", email_type: "Report" }],
    hospital_mobile: [{ mobile: "" }],
    hospital_website: "",
    hospital_contact: "",
    hospital_logo: null,
  });

  useEffect(() => {
    if (hospital_id && data.length > 0) {
      const hospital = data.find(
        (hospital) => hospital.hospital_id === hospital_id
      );
      if (hospital) {
        const hospital_email = Array.isArray(hospital.hospital_email)
          ? hospital.hospital_email
          : JSON.parse(hospital.hospital_email);
        const hospital_mobile = Array.isArray(hospital.hospital_mobile)
          ? hospital.hospital_mobile
          : JSON.parse(hospital.hospital_mobile);
        setInitialValues({
          ...hospital,
          hospital_email: hospital_email.map((email) => ({
            email: email.email,
            email_type: email.email_type,
          })), // Map each email to an object with key 'email'
          hospital_mobile: hospital_mobile.map((mobile) => ({
            mobile: mobile.mobile,
          })), // Map each mobile to an object with key 'mobile'
          hospital_logo: hospital.hospital_logo || null, // Ensure hospital_logo is set properly
        });
      }
    }
  }, [hospital_id, data]);

  const putData = async (values) => {
    try {
      const formData = new FormData();
      formData.append("hospital_name", values.hospital_name);
      formData.append("hospital_address", values.hospital_address);
      formData.append("hospital_email", JSON.stringify(values.hospital_email || []));
      formData.append("hospital_mobile", JSON.stringify(values.hospital_mobile || []));
      formData.append("hospital_website", values.hospital_website);
      formData.append("hospital_contact", values.hospital_contact);

      // Check if a new image file is provided
      if (values.hospital_logo instanceof File) {
        formData.append("hospital_logo1", values.hospital_logo);
      } else if (typeof values.hospital_logo === "string") {
        // If it's a path or data URL, ensure the correct handling
        if (values.hospital_logo) {
          // If it's a valid path or data URL, use it
          formData.append("hospital_logo1", values.hospital_logo);
        } else {
          // If no image is provided, send an empty string
          formData.append("hospital_logo1", "");
        }
      } else {
        // No hospital_logo field provided in values
        formData.append("hospital_logo1", "");
      }

      const response = await http.put(`/hospital/${hospital_id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        dispatch(hospitalActions.updateHospital(values));
        // document.getElementById("edit-hospital").classList.remove("show");
      } else {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      // swal("Oops", ex.response?.data?.message || "Something went wrong!", "error");
      setAlert({ visible: true, message: ex.response?.data?.message || "Something went wrong!", type: "error" });
    }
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
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={(values, { setSubmitting }) => {
        putData(values);
        setSubmitting(false);
      }}
    >
      {({ values, handleSubmit, isSubmitting, setFieldValue }) => (
        <div className="collapse" id="edit-hospital">
          <div className="row">
            <div className="col-12">
              <div className="card mb-4">
                <div className="card-body">
                  <h4 className="d-inline-block mb-3"></h4>
                  <button
                    type="button"
                    className="close"
                    aria-label="Close"
                    data-target="#edit-hospital"
                    data-toggle="collapse"
                    aria-expanded="true"
                  >
                    <span aria-hidden="true">&times;</span>
                  </button>
                  {/* <div className="separator mb-3"></div> */}

                  <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="form-row">
                      <div className="col-md-4 form-group">
                        <label>Hospital Name</label>
                        <Field
                          type="text"
                          name="hospital_name"
                          className="form-control"
                          maxLength={50}
                        />
                        <ErrorMessage
                          name="hospital_name"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                      <div className="col-md-4 form-group">
                        <label>Hospital Website</label>
                        <Field
                          type="text"
                          name="hospital_website"
                          className="form-control"
                        />
                        <ErrorMessage
                          name="hospital_website"
                          component="span"
                          className="text-danger"
                        />
                      </div>

                      <div className="col-md-4 form-group">
                        <label>Hospital Logo</label>
                        <input
                          type="file"
                          name="hospital_logo"
                          onChange={(event) => {
                            setFieldValue(
                              "hospital_logo",
                              event.currentTarget.files[0]
                            );
                            if (
                              event.currentTarget.files &&
                              event.currentTarget.files[0]
                            ) {
                              let reader = new FileReader();
                              reader.onload = (e) => {
                                document.getElementById(
                                  "hospitalLogoPreview"
                                ).src = e.target.result;
                              };
                              reader.readAsDataURL(
                                event.currentTarget.files[0]
                              );
                            }
                          }}
                          className="form-control"
                        />
                        <ErrorMessage
                          name="hospital_logo"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="col-md-8 form-group">
                        <div className="form-row">
                          <div className="col-md-12 form-group">
                            <label>Common Company Contact</label>
                            <Field
                              type="text"
                              name="hospital_contact"
                              className="form-control"
                              placeholder=""
                              maxLength={20}
                            />
                            <ErrorMessage
                              name="hospital_contact"
                              component="span"
                              className="text-danger"
                            />
                          </div>
                        </div>

                        <div className="form-row">
                          <div className="col-md-12 form-group">
                            <label>Full Address</label>
                            <Field
                              as="textarea" // Change to textarea
                              name="hospital_address"
                              className="form-control"
                              rows="4" // Optional: Set the number of visible rows
                            />
                            <ErrorMessage
                              name="hospital_address"
                              component="span"
                              className="text-danger"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="col-md-4 form-group text-center">
                        {values.hospital_logo && (
                          <img
                            id="hospitalLogoPreview"
                            src={
                              values.hospital_logo instanceof Blob
                                ? URL.createObjectURL(values.hospital_logo)
                                : values.hospital_logo
                            }
                            alt="Hospital Logo"
                            style={{ maxWidth: "100%", height: "200px", objectFit: "contain" }}
                          />
                        )}
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="col-md-4 form-group">
                        <FieldArray name="hospital_email">
                          {(arrayHelpers) => (
                            <div>
                              {values.hospital_email.map((email, index) => (
                                <>
                                  <div className="form-row mb-2" key={index}>
                                    <div className="col-6 form-group">
                                      <label>E-mail {index + 1}</label>
                                      <div className="input-group">
                                        <Field
                                          type="email"
                                          name={`hospital_email.${index}.email`}
                                          className="form-control"
                                          maxLength={50}
                                        />
                                      </div>
                                    </div>
                                    <div className="col-4 form-group d-flex align-items-center">
                                      <div className="d-flex flex-column flex-grow-1">
                                        <label>Email Type</label>
                                        <Select
                                          styles={customStyles1}
                                          menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                          menuPosition="fixed"
                                          name={`hospital_email.${index}.email_type`}
                                          options={emailType.map((type) => ({
                                            label: type,
                                            value: type,
                                          }))}
                                          defaultValue={{
                                            label: values.hospital_email[index].email_type,
                                            value: values.hospital_email[index].email_type,
                                          }}
                                          onChange={(selectedOption) =>
                                            setFieldValue(`hospital_email.${index}.email_type`, selectedOption.value)
                                          }
                                        />
                                        <ErrorMessage
                                          name={`hospital_email.${index}.email_type`}
                                          component="span"
                                          className="text-danger"
                                        />
                                      </div>
                                    </div>
                                    <div className="col-2 form-group">
                                      <label className="text-white">Remove</label>
                                      <button
                                        type="button"
                                        className="btn"
                                        onClick={() => arrayHelpers.remove(index)}
                                      >
                                        <i className="fas fa-minus"></i>
                                      </button>
                                    </div>
                                  </div>
                                  <ErrorMessage
                                    name={`hospital_email.${index}.email`}
                                    component="span"
                                    className="text-danger"
                                  /> <br />
                                </>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  arrayHelpers.push({ email: "", email_type: "Report", })
                                }
                                className="btn"
                              >
                                <i className="fas fa-plus"></i> Add Email
                              </button>
                            </div>
                          )}
                        </FieldArray>
                      </div>

                      <div className="col-md-4 form-group">
                        <FieldArray name="hospital_mobile">
                          {(arrayHelpers) => (
                            <div>
                              {values.hospital_mobile.map((mobile, index) => (
                                <div className="form-row" key={index}>
                                  <div className="col-12 form-group">
                                    <label>Phone {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`hospital_mobile.${index}.mobile`}
                                        className="form-control"
                                        placeholder=""
                                        maxLength={20}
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
                                      name={`hospital_mobile.${index}.mobile`}
                                      component="span"
                                      className="text-danger"
                                    />
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  arrayHelpers.push({ mobile: "" })
                                }
                                className="btn"
                              >
                                <i className="fas fa-plus"></i> Add Phone
                              </button>
                            </div>
                          )}
                        </FieldArray>
                      </div>
                    </div>
                    {alert.visible && (
                      <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mb-2`} role="alert">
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
                    <button
                      className="float-right btn btn-primary btn-md btn-multiple-state"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {/* Add spinner and icons here if needed */}
                      <span className="label">Update</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Formik>
  );
}
export default EditHospitalCollapse;
