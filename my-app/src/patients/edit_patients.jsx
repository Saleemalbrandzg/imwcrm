import React, { useEffect, useState } from "react";
import PatientProfileForm from "./profile_form";
import { useParams, useLocation } from "react-router-dom";
import http from "../../src/services/httpService";
import ContactDetails from "./contact_form";
import AssignedTo from "./assignedTo_form";
import AssistantComment from "./assistantComment_form";
import DocumentDetails from "./documentDetails_form";
import UploadComponent from "./upload_form";
import VideoLink from "./videoLink";

function EditPatient({ decoded }) {
  const location = useLocation();
  const { id } = location.state || {}; // Extract the ID from state
  const [data, setData] = useState([]);
  const [appointment, setAppointment] = useState([]);
  const [consultation, setConsultation] = useState([]);
  const [company, setCompany] = useState([]);

  const [status, setStatusData] = useState([]);
  const [isDataUpdated, setIsDataUpdated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);
  const [loading3, setLoading3] = useState(false);
  const [loading4, setLoading4] = useState(false);
  const [loading5, setLoading5] = useState(false);
  const [loading6, setLoading6] = useState(false);

  // Individual alert states
  const [alertProfile, setAlertProfile] = useState({
    visible: false,
    message: "",
    type: "",
  });
  const [alertContact, setAlertContact] = useState({
    visible: false,
    message: "",
    type: "",
  });
  const [alertVideoLink, setAlertVideoLink] = useState({
    visible: false,
    message: "",
    type: "",
  });
  const [alertComment, setAlertComment] = useState({
    visible: false,
    message: "",
    type: "",
  });
  const [alertDocument, setAlertDocument] = useState({
    visible: false,
    message: "",
    type: "",
  });
  const [alertUpload, setAlertUpload] = useState({
    visible: false,
    message: "",
    type: "",
  });

  const fetchData = async (url, setter) => {
    try {
      const { data } = await http.get(url);
      setter(data);
    } catch (error) {
      console.error(`Error fetching data from ${url}:`, error);
    }
  };
  useEffect(() => {
    fetchData("/online_consultation", setConsultation);
    fetchData("/appointment", setAppointment);
    fetchData("/company", setCompany);
    fetchData("/status", setStatusData);
    fetchData("/patient_list", (data) => setData(data.patientlist));
    setIsDataUpdated(false);
  }, [isDataUpdated]);

  // Avoid accessing data array when it's empty
  const findIndex =
    data.length > 0 && data.findIndex((ele) => ele.unique_id === id);

  // Check if index is valid before accessing patient data
  const patient = findIndex !== -1 && data[findIndex];

  const putData = async (url, obj, alertType) => {
    try {
      const response = await http.put(url, obj);

      // ✅ Success response
      if (response.status === 200) {
        if (alertType === "profile")
          setAlertProfile({
            visible: true,
            message: response.data.message,
            type: "success",
          });
        if (alertType === "contact")
          setAlertContact({
            visible: true,
            message: response.data.message,
            type: "success",
          });
        if (alertType === "videoLink")
          setAlertVideoLink({
            visible: true,
            message: response.data.message,
            type: "success",
          });

        setIsDataUpdated(true);
      }
    } catch (error) {
      // ✅ Handle backend error (400, 500 etc.)
      const errorMsg =
        error.response?.data?.message || "An unexpected error occurred";

      if (alertType === "profile")
        setAlertProfile({ visible: true, message: errorMsg, type: "error" });
      if (alertType === "contact")
        setAlertContact({ visible: true, message: errorMsg, type: "error" });
      if (alertType === "videoLink")
        setAlertVideoLink({ visible: true, message: errorMsg, type: "error" });
    } finally {
      setLoading(false);
      setLoading1(false);
      setLoading2(false);
      setLoading3(false);
      setLoading6(false);
    }
  };

  const handleSubmit = (formData, alert) => {
    if (patient) {
      putData(`/patientEditById/${patient.unique_id}`, formData, alert);
    }
  };

  const handleAssignToSingle = (row) => {
    if (patient) {
      const currentDate = new Date();
      const rowWithDate = {
        ...patient,
        fromDate: currentDate, // Adding fromDate property to the single row with the current date
      };
      const name = decoded.user_name;
      const generatedBy = decoded.user_role;
      const email = decoded.user_email;
      putData("/patientEdit", {
        selectedAssignTo: row,
        assigned_person_email: email,
        name,
        generatedBy,
        selectedRows: [rowWithDate],
      });
    }
  };

  return (
    <div className="container-fluid">
      {/* Row 1 */}
      <div className="row">
        <div className="col-12">
          <div className="d-inline">
            <div className="row">
              <div className="col-5">
                <h2 className="p-2">Edit Patient</h2>
              </div>
              <div className="col-7">
                <span>&nbsp;</span>
              </div>
            </div>
          </div>
          <img
            src="/src/assets/al-images/line.svg"
            width="100%"
            height="3px"
            className="separator mb-3"
          />
        </div>
      </div>
      {/* Row 1 Ends */}

      {/* Row 2 */}
      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              {/* <h3 className="d-inline-block mb-3 font-weight-bold">Edit Patient</h3> */}
              {/* <div className="separator mb-3"></div> */}
              <h5 className="py-0 d-inline-block">Personal Profile</h5>
              <a
                href="#"
                data-toggle="collapse"
                data-target="#p-profile"
                aria-expanded="false"
                aria-controls="p-profile"
                className="float-right rotate-chevron btn btn-view"
              >
                <i className="fal fa-chevron-down"></i>
              </a>
              <hr />
              <PatientProfileForm
                datas={data}
                patient={patient}
                onHandleSubmit={handleSubmit}
                loading={loading}
                setLoading={setLoading}
                alert={alertProfile}
                setAlert={setAlertProfile}
              />
              <ContactDetails
                decoded={decoded}
                datas={data}
                patient={patient}
                onHandleSubmit={handleSubmit}
                loading1={loading1}
                setLoading1={setLoading1}
                alert={alertContact}
                setAlert={setAlertContact}
              />
              <VideoLink
                decoded={decoded}
                datas={data}
                patient={patient}
                onHandleSubmit={handleSubmit}
                loading6={loading6}
                setLoading6={setLoading6}
                alert={alertVideoLink}
                setAlert={setAlertVideoLink}
              />

              <AssignedTo
                patient={patient}
                onHandleSubmit={handleAssignToSingle}
                loading2={loading2}
                setLoading2={setLoading2}
                decoded={decoded}
              />
              <AssistantComment
                patient={patient}
                loading3={loading3}
                setLoading3={setLoading3}
                status={status}
                appointment={appointment}
                consultation={consultation}
              />
              <DocumentDetails
                patient={patient}
                onHandleSubmit={handleSubmit}
                loading4={loading4}
                setLoading4={setLoading4}
              />
              <UploadComponent
                data={data}
                patient={patient}
                loading5={loading5}
                setLoading5={setLoading5}
                company={company}
              />
            </div>
          </div>
        </div>
      </div>
      {/* Row 2 Edit Ends */}
    </div>
  );
}

export default EditPatient;
