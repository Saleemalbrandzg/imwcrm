import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { Formik, Field, FieldArray, ErrorMessage } from "formik";
import * as yup from "yup";
import { companyActions } from "../../store/companySlice";

const validationSchema = yup.object().shape({
  company_name: yup.string()
    .required("Company name is required.")
    .matches(/^[a-zA-Z0-9,-\s!@#$%^&*()_+=[\]{}|\\;:'",.<>/?`~-]*$/,
      "Only letters, numbers, spaces, hyphens, and special characters are allowed.")
    .max(50, "Company name must be less than 50 characters long."),

  company_address: yup.string(),

  company_email: yup.array().of(
    yup.object().shape({
      email: yup.string().email("Invalid Email Address")
        .max(50, "Email must be less than 50 characters."),
    })
  ),

  company_mobile: yup.array().of(
    yup.object().shape({
      mobile: yup.string()
        .matches(/^\+[0-9]+$/, "Phone Number must start with '+' followed by numbers")
        .max(20, "Phone Number must be less than 20 digits") // This includes the '+'
    })
  ),

  company_whatsapp: yup.array().of(
    yup.object().shape({
      mobile: yup.string()
        .matches(/^\+[0-9]+$/, "Phone Number must start with '+' followed by numbers")
        .max(20, "Phone Number must be less than 20 digits") // This includes the '+'
    })
  ),

  company_website: yup.string().url("Invalid URL"),

  company_contact: yup.string()
    .matches(/^\+[0-9]+$/, "Phone Number must start with '+' followed by numbers")
    .max(20, "Phone Number must be less than 20 digits") // This includes the '+'
});

function EditCompanyCollapse({ data, company_id }) {
  const dispatch = useDispatch();
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [initialValues, setInitialValues] = useState({
    company_id: "",
    company_name: "",
    company_address: "",
    company_email: [{ email: "" }],
    company_mobile: [{ mobile: "" }],
    company_whatsapp: [{ whatsapp: "" }],
    company_website: "",
    company_contact: "",
  });

  useEffect(() => {
    if (company_id && data.length > 0) {
      const company = data.find(
        (company) => company.company_id === company_id
      );
      if (company) {
        const company_email = Array.isArray(company.company_email)
          ? company.company_email
          : JSON.parse(company.company_email);
        const company_mobile = Array.isArray(company.company_mobile)
          ? company.company_mobile
          : JSON.parse(company.company_mobile);
        const company_whatsapp = Array.isArray(company.company_whatsapp)
          ? company.company_whatsapp
          : JSON.parse(company.company_whatsapp);
        setInitialValues({
          ...company,
          company_email: company_email.map((email) => ({
            email: email.email,
          })), // Map each email to an object with key 'email'
          company_mobile: company_mobile.map((mobile) => ({
            mobile: mobile.mobile,
          })), // Map each mobile to an object with key 'mobile'
          company_whatsapp: company_whatsapp.map((whatsapp) => ({
            whatsapp: whatsapp.whatsapp,
          })),
        });
      }
    }
  }, [company_id, data]);

  const putData = async (values) => {
    try {
      const formData = {
        company_name: values.company_name,
        company_address: values.company_address,
        company_email: values.company_email, // No need to use JSON.stringify, since it's already an array
        company_mobile: values.company_mobile, // No need to use JSON.stringify, since it's already an array
        company_whatsapp: values.company_whatsapp, // No need to use JSON.stringify, since it's already an array
        company_website: values.company_website,
        company_contact: values.company_contact,
      };
      const response = await http.put(`/company/${company_id}`, formData);

      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        dispatch(companyActions.updateCompany(values));
        // document.getElementById("edit-company").classList.remove("show");
      } else {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      // swal("Oops", ex.response.data.message, "error");
      setAlert({ visible: true, message: ex.response.data.message, type: "error" });
    }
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
        <div className="collapse" id="edit-company">
          <div className="row">
            <div className="col-12">
              <div className="card mb-4">
                <div className="card-body">
                  <h4 className="d-inline-block mb-3"></h4>
                  <button
                    type="button"
                    className="close"
                    aria-label="Close"
                    data-target="#edit-company"
                    data-toggle="collapse"
                    aria-expanded="true"
                  >
                    <span aria-hidden="true">&times;</span>
                  </button>
                  {/* <div className="separator mb-3"></div> */}

                  <form onSubmit={handleSubmit}>
                    <div className="form-row">
                      <div className="col-md-4 form-group">
                        <label>Company Name</label>
                        <Field
                          type="text"
                          name="company_name"
                          className="form-control"
                          maxLength={50}
                        />
                        <ErrorMessage
                          name="company_name"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                      <div className="col-md-4 form-group">
                        <label>Company Website</label>
                        <Field
                          type="text"
                          name="company_website"
                          className="form-control"
                        />
                        <ErrorMessage
                          name="company_website"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                      <div className="col-md-4 form-group">
                        <label>Common Company Contact</label>
                        <Field
                          type="text"
                          name="company_contact"
                          className="form-control"
                          placeholder=""
                          maxLength={20}
                        />
                        <ErrorMessage
                          name="company_contact"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="col-md-12 form-group">
                        <label>Company Address</label>
                        <Field
                          type="text"
                          name="company_address"
                          className="form-control"
                          as="textarea" // Change to textarea
                          rows="4" // Optional: Set the number of visible rows
                        />
                        <ErrorMessage
                          name="company_address"
                          component="span"
                          className="text-danger"
                        />
                      </div>
                    </div>


                    <div className="form-row">
                      <div className="col-md-4 form-group">
                        <FieldArray name="company_email">
                          {(arrayHelpers) => (
                            <div>
                              {values.company_email.map((email, index) => (
                                <div className="form-row" key={index}>
                                  <div className="col-12 form-group">
                                    <label>E-mail {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`company_email.${index}.email`}
                                        className="form-control"
                                        maxLength={50}
                                      />
                                      <ErrorMessage
                                        name={`company_email.${index}.email`}
                                        component="span"
                                        className="text-danger"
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
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  arrayHelpers.push({ email: "" })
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
                        <FieldArray name="company_mobile">
                          {(arrayHelpers) => (
                            <div>
                              {values.company_mobile.map((mobile, index) => (
                                <div className="form-row" key={index}>
                                  <div className="col-12 form-group">
                                    <label>Mobile {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`company_mobile.${index}.mobile`}
                                        className="form-control"
                                        placeholder=""
                                        maxLength={20}
                                      />
                                      <ErrorMessage
                                        name={`company_mobile.${index}.mobile`}
                                        component="span"
                                        className="text-danger"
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
                                <i className="fas fa-plus"></i> Add Mobile
                              </button>
                            </div>
                          )}
                        </FieldArray>
                      </div>

                      <div className="col-md-4 form-group">
                        <FieldArray name="company_whatsapp">
                          {(arrayHelpers) => (
                            <div>
                              {values.company_whatsapp.map((whatsapp, index) => (
                                <div className="form-row" key={index}>
                                  <div className="col-12 form-group">
                                    <label>WhatsApp Number {index + 1}</label>
                                    <div className="input-group">
                                      <Field
                                        type="text"
                                        name={`company_whatsapp.${index}.whatsapp`}
                                        className="form-control"
                                        maxLength={20}
                                      />
                                      <ErrorMessage
                                        name={`company_whatsapp.${index}.whatsapp`}
                                        component="span"
                                        className="text-danger"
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
                                  </div>
                                </div>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  arrayHelpers.push({ whatsapp: "" })
                                }
                                className="btn"
                              >
                                <i className="fas fa-plus"></i> Add WhatsApp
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
                      className="float-right btn btn-primary btn-sm btn-multiple-state"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      Update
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
export default EditCompanyCollapse;
