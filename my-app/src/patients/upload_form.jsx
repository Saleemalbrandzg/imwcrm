import React, { useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import http from "../../src/services/httpService";
import pdfIcon from "../assets/pdfImg/pdfIcon.png";
import imgIcon from "/src/assets/pdfImg/imgIcon.png";

const thumb = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  borderRadius: 2,
  // border: '1px solid #eaeaea',
  // padding: '20px',
  width: "100%",
  boxSizing: "border-box",
  // marginBottom: '26px',  // Added margin bottom for spacing
};

const thumbInner = {
  // display: 'flex',
  // width: '100%',
  // height: 'auto',
  // overflow: 'hidden'
};

const img = {
  display: "block",
  width: "200px",
  height: "100px",
  padding: 6,
};

const fileName = {
  fontSize: "12px",
  textAlign: "center",
  wordWrap: "break-word",
  width: "100%",
};

const UploadComponent = ({ patient, loading5, setLoading5, company }) => {
  const [patient_upload_photo, setFiles] = useState([]);
  const { acceptedFiles, getRootProps, getInputProps } = useDropzone({
    accept: {
      "image/png": [".png"],
      "image/jpg": [".jpg"],
      "image/jpeg": [".jpeg"],
      "application/pdf": [".pdf"],
    },
    onDrop: (acceptedFiles) => {
      setFiles(
        acceptedFiles.map((file) =>
          Object.assign(file, {
            preview:
              file.type === "application/pdf"
                ? pdfIcon
                : URL.createObjectURL(file),
          })
        )
      );
    },
    maxFiles: 10,
  });
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  // pdf handling starts*********************
  // const isPdf = (url) => {
  //     return url.includes('/file/d/') && !url.includes('image'); // crude check for non-image files
  // };
  const isPdf = (type) => {
    return type === "application/pdf";
  };
  const getFileName = (url) => {
    return url.split("/").pop(); // Extracts the file name from the URL
  };
  // pdf handling ends*********************

  // Check if userPreview is available and index exists
  let docUploadUrl = null;
  if (
    patient &&
    Array.isArray(patient.patient_upload_photo) &&
    patient.patient_upload_photo.length > 0
  ) {
    // Get the current base URL
    const baseUrl = window.location.origin;
    // Construct the dynamic profile picture URL
    docUploadUrl = patient.patient_upload_photo.map(
      (ele) => `${baseUrl}/${ele}`
    );
  }

  // }, [patient]);
  useEffect(() => {
    if (
      patient &&
      Array.isArray(patient.patient_upload_photo) &&
      patient.patient_upload_photo.length > 0
    ) {
      const updatedFiles = patient.patient_upload_photo
        .filter((item) => item && item.url && item.type)
        .map((item, index) => ({
          name: `Patient File ${index + 1}`,
          preview: item.url.includes("/d/")
            ? `https://drive.google.com/uc?export=view&id=${
                item.url.match(/\/d\/(.+?)(\/|$)/)?.[1]
              }`
            : item.url,
          isPdf: item.type === "application/pdf",
          type: item.type,
          filename:
            item.filename.length > 20
              ? `${item.filename.substring(0, 20)}...`
              : item.filename || `Patient File ${index + 1}`,
        }));
      setFiles(updatedFiles);
    }
  }, [patient]);

  const thumbs = patient_upload_photo.map((ele, index) => (
    <div className="col-12 col-lg-6" style={thumb} key={index}>
      <div style={thumbInner}>
        <a href="javascript:void(0)" rel="noopener noreferrer">
          <img
            src={isPdf(ele.type) ? pdfIcon : imgIcon}
            alt={isPdf(ele.type) ? "PDF Icon" : ele.name}
            style={img}
            onLoad={() => {
              if (!isPdf(ele.type)) URL.revokeObjectURL(ele.preview);
            }}
          />
        </a>
      </div>
      <div className="mt-2">
        <span>{ele.filename}</span>
      </div>
    </div>
  ));

  const putData = async (url, formDataToSend) => {
    try {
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
      setLoading5(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if no files are selected
    if (acceptedFiles.length === 0) {
      setAlert({
        visible: true,
        message: "Please upload a file before submitting.",
        type: "warning",
      });
      return; // Prevent form submission if no files are uploaded
    }

    const formDataToSend = new FormData();
    formDataToSend.append("patient_id", patient.patient_id);
    formDataToSend.append("patient_name", patient.patient_name);
    formDataToSend.append("patient_country", patient.patient_country);
    formDataToSend.append("patient_department", patient.patient_department); // Append patient_name
    acceptedFiles.forEach((file) => {
      formDataToSend.append("patient_upload_photo", file);
    });
    setLoading5(true);
    putData(`/patientEditUploadPhoto/${patient.unique_id}`, formDataToSend);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <h5 className="py-0 d-inline-block">Uploads</h5>
        <a
          href="#"
          data-toggle="collapse"
          data-target="#Uploads"
          aria-expanded="false"
          aria-controls="Uploads"
          className="float-right rotate-chevron btn btn-view"
        >
          <i className="fal fa-chevron-down"></i>
        </a>
        <hr />
        <div id="Uploads" className="collapse show">
          {" "}
          {/* Make sure the collapse is expanded */}
          <div className="row">
            <div className="col-12">
              <p className="mb-0">
                <i className="far fa-upload mr-1"></i> Upload Patient Reports
              </p>
            </div>
            <div className="col-12 mt-2">
              {/* <div className="container"> */}
              <div {...getRootProps({ className: "dropzone" })}>
                <input {...getInputProps()} />
                <p>Patient Health Condition and Reports</p>
                <div className="row">{thumbs}</div>
              </div>
              {/* </div> */}
            </div>

            <div className="col-sm-12">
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
            <div className="col-12">
              <button
                type="submit"
                className="btn btn-primary btn-md float-right mt-2 btn-multiple-state"
              >
                {loading5 ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  "Update"
                )}
              </button>
            </div>
          </div>
          <hr />
        </div>
      </form>
    </div>
  );
};

export default UploadComponent;
