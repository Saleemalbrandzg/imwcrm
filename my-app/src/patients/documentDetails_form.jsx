import React, { useEffect, useState } from "react";
import http from "../../src/services/httpService";
import pdfIcon from "../assets/pdfImg/pdfIcon.png";
import imgIcon from "/src/assets/pdfImg/imgIcon.png";

const DocumentDetails = ({ patient, loading4, setLoading4 }) => {
  const [formData, setFormData] = useState({
    patient_passport_number: "",
    patient_passport_photo: [],
    patient_visa_number: "",
    patient_visa_photo: [],
  });
  // pdf handling starts*********************
  const isPdf = (type) => {
    return type === "application/pdf";
  };
  const [passportCheck, setPassportCheck] = useState("No");
  const [visaCheck, setVisaCheck] = useState("No");
  const [errorMsg, setErrors] = useState({});

  const [passportPhotoChanged, setPassportPhotoChanged] = useState(false);
  const [visaPhotoChanged, setVisaPhotoChanged] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  useEffect(() => {
    if (patient) {
      // Populate form data if patient prop is provided
      const updatedFormData = {
        ...formData,
        patient_passport_number: patient.patient_passport_number || "",
        patient_passport_photo: patient.patient_passport_photo || [],
        patient_visa_number: patient.patient_visa_number || "",
        patient_visa_photo: patient.patient_visa_photo || [],
      };
      setFormData(updatedFormData);

      // Set "Passport-Check" to "No" by default if no passport data
      if (
        !patient.patient_passport_number &&
        patient.patient_passport_photo.length === 0
      ) {
        setPassportCheck("No");
      } else {
        setPassportCheck("Yes");
      }
      // Set "Visa-Check" to "No" by default if no passport data
      if (
        !patient.patient_visa_number &&
        patient.patient_visa_photo.length === 0
      ) {
        setVisaCheck("No");
      } else {
        setVisaCheck("Yes");
      }
    }
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    handleFocusValidation(e);
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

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

    // Set the corresponding photo changed state
    if (name === "patient_passport_photo") {
      setPassportPhotoChanged(true);
    } else if (name === "patient_visa_photo") {
      setVisaPhotoChanged(true);
    }
  };

  const handlePassportChange = (event) => {
    setPassportCheck(event.target.value);
  };

  const handleVisaChange = (event) => {
    setVisaCheck(event.target.value);
  };

  const putData = async (url, obj) => {
    try {
      const formDataToSend = new FormData();

      // Append non-file fields first
      formDataToSend.append("patient_id", patient.patient_id);
      formDataToSend.append("patient_name", patient.patient_name);
      formDataToSend.append("patient_department", patient.patient_department);
      formDataToSend.append("patient_country", patient.patient_country);
      formDataToSend.append(
        "patient_passport_number",
        obj.patient_passport_number
      );
      formDataToSend.append("patient_visa_number", obj.patient_visa_number);

      // ✅ Append radiobox values
      formDataToSend.append("passport_check", passportCheck);
      formDataToSend.append("visa_check", visaCheck);

      if (obj.patient_passport_photo) {
        obj.patient_passport_photo.forEach((file) => {
          formDataToSend.append("patient_passport_photo", file);
        });
      }

      if (obj.patient_visa_photo) {
        obj.patient_visa_photo.forEach((file) => {
          formDataToSend.append("patient_visa_photo", file);
        });
      }

      const response = await http.put(url, formDataToSend);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      // swal("Oops", "An error occurred", "error");
      setAlert({ visible: true, message: "An error occurred", type: "error" });
    } finally {
      setLoading4(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let errors = validateAll();
    if (isValid(errors)) {
      setLoading4(true);
      putData(`/patientEditById/${patient.unique_id}`, formData);
    } else {
      console.error(
        "Form submission failed. Please fill in all required fields."
      );
      // swal("Oops", "Form submission failed. Please fill in all required fields.", "error");
      setAlert({
        visible: true,
        message: "Form submission failed. Please fill in all required fields.",
        type: "error",
      });
    }
  };

  // Validation code:-
  const isValid = (errors) => {
    return Object.keys(errors).every((key) => errors[key] === "");
  };

  const validateAll = () => {
    let errors = {};

    const passportError = handlePassportNumber(formData);
    const visaError = handleVisaNumber(formData);

    if (passportError && visaError) {
      // If both fields have errors, show them
      errors.patient_passport_number = passportError;
      errors.patient_visa_number = visaError;
    } else {
      // If at least one is valid, don't flag any error
      errors.patient_passport_number = "";
      errors.patient_visa_number = "";
    }

    return errors;
  };

  const handlePassportNumber = (formData) => {
    if (!formData.patient_passport_number) {
      return ""; // Not required if visa number is present
    }
    if (
      !/^[a-zA-Z0-9-\s]+$/.test(formData.patient_passport_number) ||
      formData.patient_passport_number.length >= 40
    ) {
      return "Max. 40 alphanumeric characters with hyphen are allowed.";
    }
    return "";
  };

  const handleVisaNumber = (formData) => {
    if (!formData.patient_visa_number) {
      return ""; // Not required if passport number is present
    }
    if (
      !/^[a-zA-Z0-9-\s]+$/.test(formData.patient_visa_number) ||
      formData.patient_visa_number.length >= 40
    ) {
      return "Max. 40 alphanumeric characters with hyphen are allowed.";
    }
    return "";
  };

  const handleFocusValidation = (e) => {
    const { name, value } = e.target;
    let error = "";

    switch (name) {
      case "patient_passport_number":
        error = handlePassportNumber({ patient_passport_number: value });
        setErrors({ ...errorMsg, patient_passport_number: error });
        break;
      case "patient_visa_number":
        error = handleVisaNumber({ patient_visa_number: value });
        setErrors({ ...errorMsg, patient_visa_number: error });
        break;
      default:
        break;
    }
  };

  //****************************************************************************************************************************************** */
  let docPassportUrl = null;
  let docVisaUrl = null;

  // Check if userPreview is available and index exists
  if (formData.patient_passport_photo) {
    // Get the current base URL
    const baseUrl = window.location.origin;
    // Construct the dynamic profile picture URL
    docPassportUrl = `${baseUrl}/${formData.patient_passport_photo}`;
  }
  // Check if userPreview is available and index exists
  if (formData.patient_visa_photo) {
    // Get the current base URL
    const baseUrl = window.location.origin;
    // Construct the dynamic profile picture URL
    docVisaUrl = `${baseUrl}/${formData.patient_visa_photo}`;
  }
  //******************************************************************************************************************************************* */

  return (
    <>
      <div>
        <h5 className="py-0 d-inline-block">Document Details</h5>
        <a
          href="#"
          data-toggle="collapse"
          data-target="#doc-details"
          aria-expanded="false"
          aria-controls="doc-details"
          className="float-right rotate-chevron btn btn-view"
        >
          <i className="fal fa-chevron-down"></i>
        </a>
        <hr />
        <form encType="multipart/form-data">
          <div id="doc-details" className="collapse">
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
                      checked={
                        passportCheck === "Yes" ||
                        (formData.patient_passport_photo.length > 0 &&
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
                  (formData.patient_passport_photo.length > 0 &&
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
                          onChange={handleFileChange}
                        />
                        <label
                          className="custom-file-label"
                          htmlFor="inputGroupFile02"
                        >
                          {formData.patient_passport_photo.length > 0
                            ? `${formData.patient_passport_photo.length} files selected`
                            : ".pdf .png .jpg"}
                        </label>
                      </div>
                    </div>
                    <label className="font-weight-semibold my-3">
                      Passport No:
                    </label>
                    <input
                      type="text"
                      name="patient_passport_number"
                      value={formData.patient_passport_number}
                      className="form-control"
                      placeholder=""
                      onChange={handleChange}
                      onBlur={handleFocusValidation}
                      // disabled={!passportPhotoChanged}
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
                                        })} */}

                    {formData.patient_passport_photo.map((photo, index) => {
                      const isGoogleDriveLink =
                        typeof photo.url === "string" &&
                        photo.url.includes("drive.google");
                      const link = isGoogleDriveLink
                        ? photo.url
                        : `${window.location.origin}/${photo.url || photo.url}`;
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
                  <i className="fad fa-id-card mr-1"></i> Visa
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
                      checked={
                        visaCheck === "Yes" ||
                        (formData.patient_visa_photo.length > 0 &&
                          visaCheck !== "No")
                      }
                    />
                    <label className="custom-control-label" htmlFor="Visa-Yes">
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
                      onChange={handleVisaChange}
                      checked={visaCheck === "No"}
                    />
                    <label className="custom-control-label" htmlFor="Visa-No">
                      No
                    </label>
                  </div>
                </div>
                {(visaCheck === "Yes" ||
                  (formData.patient_visa_photo.length > 0 &&
                    visaCheck !== "No")) && (
                  <>
                    <div id="Visa-Show" className="input-group">
                      <div className="input-group">
                        <div className="custom-file">
                          <input
                            name="patient_visa_photo"
                            className="custom-file-input"
                            type="file"
                            accept="image/png, image/gif, image/jpeg, application/pdf"
                            multiple
                            onChange={handleFileChange}
                          />
                          <label
                            className="custom-file-label m-0"
                            htmlFor="Visa-Upload"
                          >
                            {formData.patient_visa_photo.length > 0
                              ? `${formData.patient_visa_photo.length} files selected`
                              : ".pdf .png .jpg"}
                          </label>
                        </div>
                      </div>
                    </div>
                    <label className="font-weight-semibold my-3">
                      Visa No:
                    </label>
                    <input
                      type="text"
                      name="patient_visa_number"
                      className="form-control"
                      value={formData.patient_visa_number}
                      placeholder=""
                      onChange={handleChange}
                      onBlur={handleFocusValidation}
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
                {formData.patient_visa_photo.length > 0 && (
                  <div className="image-container">
                    {/* {formData.patient_visa_photo.map((file, index) => {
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
                                                            alt={`Visa Preview ${index + 1}`}
                                                            className="img-fluid"
                                                            style={{ height: "auto", width: "100px" }}
                                                        />
                                                    )}
                                                </div>
                                            );
                                        })} */}
                    {formData.patient_visa_photo.map((photo, index) => {
                      const isGoogleDriveLink =
                        typeof photo.url === "string" &&
                        photo.url.includes("drive.google");
                      const link = isGoogleDriveLink
                        ? photo.url
                        : `${window.location.origin}/${photo.url || photo.url}`;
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

                    {/* <a
                                            href="#"
                                            data-toggle="modal"
                                            data-target="#visa-modal"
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
              <div className="col-sm-5"></div>
              <div className="col-sm-5">
                {alert.visible && (
                  <div
                    className={`alert alert-${
                      alert.type === "success" ? "success" : "danger"
                    } alert-dismissible fade show mt-2`}
                    role="alert"
                  >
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
                    </strong>{" "}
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
              <div className="col-sm-12">
                <button
                  className="btn btn-primary btn-md float-right mt-2 btn-multiple-state"
                  onClick={handleSubmit}
                >
                  {loading4 ? (
                    <span className="spinner-border spinner-border-sm"></span>
                  ) : (
                    "Update"
                  )}
                </button>
              </div>
            </div>
            <hr />
          </div>

          <div>
            {/* Modals */}
            {/* Passport Modal */}
            <div
              className="modal fade"
              id="passport"
              tabIndex="-1"
              role="dialog"
              aria-labelledby="passportLabel"
              aria-hidden="true"
            >
              <div
                className="modal-dialog modal-dialog-centered"
                role="document"
              >
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title" id="passportLabel">
                      Passport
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
                    {formData.patient_passport_photo &&
                      formData.patient_passport_photo.length > 0 && (
                        <div>
                          {formData.patient_passport_photo.map(
                            (file, index) => (
                              <div key={index}>
                                {file.url && file.type ? (
                                  file.type.includes("application/pdf") ? (
                                    <embed
                                      src={
                                        typeof file.url === "string"
                                          ? file.url
                                          : URL.createObjectURL(file.url)
                                      }
                                      type="application/pdf"
                                      width="100%"
                                      height="500px"
                                    />
                                  ) : (
                                    <img
                                      src={
                                        typeof file.url === "string"
                                          ? file.url
                                          : URL.createObjectURL(file.url)
                                      }
                                      alt="Passport Preview"
                                      className="img-fluid"
                                      style={{ height: "auto", width: "100%" }}
                                    />
                                  )
                                ) : null}
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      data-dismiss="modal"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Visa Modal */}
            <div
              className="modal fade"
              id="visa"
              tabIndex="-1"
              role="dialog"
              aria-labelledby="visaLabel"
              aria-hidden="true"
            >
              <div
                className="modal-dialog modal-dialog-centered"
                role="document"
              >
                <div className="modal-content">
                  <div className="modal-header">
                    <h5 className="modal-title" id="visaLabel">
                      Visa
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
                    {formData.patient_visa_photo &&
                      formData.patient_visa_photo.length > 0 && (
                        <div>
                          {formData.patient_visa_photo.map((file, index) => (
                            <div key={index}>
                              {file.url && file.type ? (
                                file.type.includes("application/pdf") ? (
                                  <embed
                                    src={
                                      typeof file.url === "string"
                                        ? file.url
                                        : URL.createObjectURL(file.url)
                                    }
                                    type="application/pdf"
                                    width="100%"
                                    height="500px"
                                  />
                                ) : (
                                  <img
                                    src={
                                      typeof file.url === "string"
                                        ? file.url
                                        : URL.createObjectURL(file.url)
                                    }
                                    alt="Visa Preview"
                                    className="img-fluid"
                                    style={{ height: "auto", width: "100%" }}
                                  />
                                )
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      data-dismiss="modal"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {/* Visa Modal Ends */}
          </div>
        </form>
      </div>

      {/* Upload Passport Modal Starts */}
      <div
        className="modal fade"
        id="document-modal"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="document-modal-label"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="document-modal-label">
                Passport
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
              <div>
                {formData.patient_passport_photo.map((file, index) => {
                  let fileURL = "";
                  let isPDF = false;

                  if (file && typeof file.url === "string") {
                    fileURL = file.url.startsWith("http")
                      ? file.url
                      : `${window.location.origin}/${file.url}`;
                    isPDF = file.url.toLowerCase().endsWith(".pdf");
                  } else if (
                    (file && file.url instanceof File) ||
                    file.url instanceof Blob
                  ) {
                    fileURL = URL.createObjectURL(file.url);
                    isPDF = file.url.type === "application/pdf";
                  } else {
                    return null; // Skip invalid entries
                  }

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
      {/* Upload Passport Modal Ends */}

      {/* Upload Visa Modal Starts */}
      <div
        className="modal fade"
        id="visa-modal"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="document-modal-label"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="document-modal-label">
                Visa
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
              <div>
                {/* {formData.patient_visa_photo.map((file, index) => {
                                    // Check if file is a string (URL) or a File object
                                    const isFileString = typeof file.url === 'string';
                                    const fileURL = isFileString ? `${window.location.origin}/${file.url}` : URL.createObjectURL(file.url);

                                    // Check if file is a PDF or an image
                                    const isPDF = isFileString ? file.url.endsWith('.pdf') : file.type === 'application/pdf';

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
                                })} */}
                {formData.patient_visa_photo.map((file, index) => {
                  let fileURL = "";
                  let isPDF = false;

                  if (file && typeof file.url === "string") {
                    fileURL = file.url.startsWith("http")
                      ? file.url
                      : `${window.location.origin}/${file.url}`;
                    isPDF = file.url.toLowerCase().endsWith(".pdf");
                  } else if (
                    (file && file.url instanceof File) ||
                    file.url instanceof Blob
                  ) {
                    fileURL = URL.createObjectURL(file.url);
                    isPDF = file.url.type === "application/pdf";
                  } else {
                    return null; // Skip invalid entries
                  }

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
      {/* Upload Visa Modal Ends */}
    </>
  );
};

export default DocumentDetails;
