import DataTable from "react-data-table-component";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { consultationActions } from "../../store/onlineConsultationSlice";
import swal from "sweetalert";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import Select from "react-select";
import { useDropzone } from "react-dropzone";
import GeneratePDF from "./generatePDF";
import html2pdf from "html2pdf.js";
import pdfIcon from "../../assets/pdfImg/pdfIcon.png";
import imgIcon from "../../assets/pdfImg/imgIcon.png";

const extractEmail = (str) => {
  const match = str.match(/<([^>]+)>/);
  return match ? match[1] : str;
};

const thumb = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  borderRadius: 2,
  border: "1px solid #eaeaea",
  padding: "20px",
  width: "100%",
  boxSizing: "border-box",
  marginBottom: "26px", // Added margin bottom for spacing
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

function ConsultationTable({
  setFilteredData,
  filteredData,
  search,
  setSearch,
  onHanldeEdit,
  decoded,
  company,
  hospital,
  setUpdate,
  appointment,
  consultation,
}) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const dropdownRef = useRef(null);
  const [badgeClick, setBadgeClick] = useState(false);
  const [email, setEmail] = useState([]);
  const [hospMatch, setHospMatch] = useState("");
  const [email_id_reply, setEmailReply] = useState("");
  const [patient_health_comment, setPatientHealthComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [ids, setID] = useState("");

  const [patient_status, setPatientStatus] = useState("");
  const [patientHealth, setPatientHealth] = useState("");
  const [assistantComment, setAssistantComment] = useState([]);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [patientHealthError, setPatientHealthError] = useState("");
  const [commentedBy, setCommentedBy] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [selectedRow1, setSelectedRow1] = useState(null);
  const [mobileNum, setMobile] = useState("");
  const [loadingRow, setLoadingRow] = useState(null);
  const [nameOfHospital, setHospitalName] = useState("");
  const [rows, setRows] = useState(null);
  const [patient_upload_photo, setFiles] = useState([]);

  const [email_reply, setEmailReplyData] = useState([]);
  const [email_unique_id, setEmailID] = useState([]);
  const [hospitals_name, setHospitalsName] = useState("");
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [statusDate, setStatusDate] = useState("");
  const [errorDate, setDateError] = useState("");

  // pdf handling starts*********************
  const isPdf = (type) => {
    return type === "application/pdf";
  };

  // 27/03/2025
  const [hospitalsArray, setHospitals] = useState([]);
  const [allEmails, setAllEmails] = useState([]);

  const handleResponse = (row) => {
    const matchedHospital =
      hospitalsArray &&
      hospitalsArray.length > 0 &&
      hospitalsArray.find(
        (hospital) => hospital.hospital_name === row.consultation_hospital
      );

    // Extract emails if hospital is found
    const emails = matchedHospital ? matchedHospital.hospital_email : [];

    setHospMatch(row.patient_id);
    setMobile(row.patient_mobile);
    setHospitalName(row.consultation_hospital);
    setRows(row);
    setAllEmails(emails); // Store the matched hospital's emails in allEmails
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setStatusDate(selectedDate);
    setDateError("");
  };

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
            preview: file.type.startsWith("image/")
              ? URL.createObjectURL(file)
              : "",
          })
        )
      );
    },
    maxFiles: 10,
  });

  const thumbs = patient_upload_photo.map((ele) => (
    <div className="col-6 border text-center p-2" key={ele.name}>
      <div style={thumbInner}>
        <div>
          {ele.type === "image/jpeg" || ele.type === "image/png" ? (
            <img
              src="/src/assets/pdfImg/imgIcon.png"
              width="10%"
              height="10%"
              alt="IMG Icon"
            />
          ) : ele.type === "application/pdf" ? (
            <img
              src="/src/assets/pdfImg/pdfIcon.png"
              width="10%"
              height="10%"
              alt="PDF Icon"
            />
          ) : (
            <p>{ele.name}</p>
          )}
        </div>
      </div>
      <div style={fileName}>{ele.name}</div>
    </div>
  ));

  const postData = async (url, obj) => {
    try {
      const response = await http.post(url, obj);
      if (response.status === 200) {
        swal("Success!", response.data.message, "success");
      } else if (response.status === 400) {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        swal("Oops", ex.response.data.message, "error");
      } else {
        // Handle any unexpected errors
        swal("Error", "An error occurred ", "error");
      }
    } finally {
      // After operation, reset loadingRow to null
      setLoadingRow(null);
    }
  };
  const handleResendEmail = useCallback(
    (row) => {
      setLoadingRow(row.unique_id);
      const hospId = {
        ...row,
        resend: "true",
        mobile: decoded.user_mobile,
        name: decoded.user_name,
      };
      postData("/online_consultation", hospId);
    },
    [decoded]
  );

  // Modal Starts for Status Update:*************************************************
  const handleCommentChange = useCallback((event) => {
    const { name, value } = event.target;
    if (name === "comment") {
      setComment(value);
      if (value.length > 1000) {
        setCommentError("Comment cannot exceed 1000 characters.");
      } else {
        setCommentError("");
      }
    } else if (name === "patientHealth") {
      setPatientHealth(value);
      if (value.length > 1000) {
        setPatientHealthError(
          "Patient health condition cannot exceed 1000 characters."
        );
      } else {
        setPatientHealthError("");
      }
    }

    setGeneralError("");
  }, []);

  const handlePatientStatusSelect = useCallback((selectedOption) => {
    setPatientStatus(selectedOption.value);
  }, []);

  useEffect(() => {
    if (selectedRow1 !== null) {
      setAssistantComment(selectedRow1.assistant_comment || []);
      setCommentedBy(selectedRow1.assign_to);
    }
  }, [selectedRow1]);

  const handleStatusSubmit = async (event) => {
    event.preventDefault();
    if (!statusDate) {
      // If date is not selected, set the error message
      setDateError("Please select a date.");
      return;
    }
    if (!comment && !patientHealth) {
      setGeneralError(
        "Please provide Assistant Comment and/or Patient Health Condition."
      );
      return;
    }

    if (comment.length > 1000 || patientHealth.length > 1000) {
      setGeneralError("Please ensure both fields are within 1000 characters.");
      return;
    }

    const currentDate = new Date();
    const newComment = {
      status: patient_status,
      asstComment: comment,
      commentedBy,
      patientHealth,
      commentDate: currentDate,
      statusDate: statusDate,
    };
    const updatedComments = [...assistantComment, newComment];
    setAssistantComment(updatedComments);
    const updatedRowData = {
      ...selectedRow1,
      patient_status: patient_status,
      assistant_comment: updatedComments,
    };
    // Update the appointment only if there is a matching entry in the appointment array
    const currentAppointment = appointment.find(
      (ele) => ele.unique_id === selectedRow1.unique_id
    );
    const currentConsultation = consultation.find(
      (ele) => ele.unique_id === selectedRow1.unique_id
    );

    if (appointment.length > 0 && currentAppointment) {
      if (currentAppointment.doctor_date) {
        const appointmentDate = new Date(currentAppointment.doctor_date);
        const updatedFormData = {
          ...updatedRowData,
          doctor_date: appointmentDate,
          patient_status: patient_status,
          assistant_comment: updatedComments,
        };
        putData(`/appointment/${selectedRow1.unique_id}`, updatedFormData);
      }
    }
    if (consultation.length > 0 && currentConsultation) {
      if (currentConsultation.consultation_date) {
        const consultationDate = new Date(
          currentConsultation.consultation_date
        );
        const updatedPatient1 = {
          ...updatedRowData,
          consultation_date: consultationDate,
          patient_status: patient_status,
          assistant_comment: updatedComments,
        };
        putData(
          `/online_consultation/${selectedRow1.unique_id}`,
          updatedPatient1
        );
      }
    }
    putData(`/patientEditById/${selectedRow1.unique_id}`, updatedRowData);

    setBadgeClick(false);
    setSelectedRow1(null);
    setComment(""); // Clear the comment
    setStatusDate("");
    setPatientHealth(""); // Clear the patient health condition
    setUpdate(true);
  };
  // Modal Ends for Status Update:*************************************************

  const handleReply = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUpdate(true);

    // Get selected company info
    const selectedCompany = company[0] || {};
    const rowData = {
      ...rows,
      company_contact: selectedCompany?.company_contact || null,
      company_whatsapp:
        selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
      company_whatsapps: selectedCompany?.company_whatsapp || null,
      company_address: selectedCompany?.company_address || null,
      company_website: selectedCompany?.company_website || null,
      company_email: selectedCompany?.company_email?.[0]?.email || null,
      company_name: selectedCompany?.company_name || null,
      patient_upload_photo: patient_upload_photo || [],
    };

    try {
      // Generate PDF from HTML content
      const pdfContent = await GeneratePDF(rowData);
      const pdfOptions = {
        margin: [0, 0, 0, 0],
        filename: `${rowData.patient_id}-consultation.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "px", format: [1250, 842], orientation: "portrait" },
      };

      const pdfBlob = await html2pdf()
        .set(pdfOptions)
        .from(pdfContent)
        .outputPdf("blob");

      // Upload PDF to backend
      const pdfFormData = new FormData();
      pdfFormData.append("moduleName", "Online Consultation");
      pdfFormData.append("patientId", rowData.patient_id);
      pdfFormData.append("patientName", rowData.patient_name);
      pdfFormData.append("patientDepartment", rowData.patient_department);
      pdfFormData.append("patientCountry", rowData.patient_country);
      pdfFormData.append("hospitalName", rowData.consultation_hospital);
      pdfFormData.append(
        "pdf",
        pdfBlob,
        `${rowData.patient_id}-consultation.pdf`
      );

      await http.post("/save_pdf", pdfFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    } catch (savePdfError) {
      console.error("Error uploading PDF to backend:", savePdfError);
      setAlert({
        visible: true,
        message: "Error uploading PDF to backend",
        type: "error",
      });
      setLoading(false);
      return;
    }

    // Generate unique ID
    const generateId = () =>
      "IMW-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");

    const id = generateId();

    // Construct form data for email reply
    const formDataToSend = new FormData();

    patient_upload_photo.forEach((file) => {
      formDataToSend.append("patient_upload_photo", file);
    });

    formDataToSend.append("patient_health_comment", patient_health_comment);
    formDataToSend.append("email_id_reply", email_id_reply);
    formDataToSend.append("ids", ids);
    formDataToSend.append("email_unique_id", email_unique_id);
    formDataToSend.append("hospitals_name", hospitals_name);
    formDataToSend.append("email_id", id);
    formDataToSend.append("response", "onlineConsultation");
    formDataToSend.append("mobile", decoded.user_mobile);
    formDataToSend.append("name", decoded.user_name);
    formDataToSend.append("allEmails", JSON.stringify(allEmails));

    // Append dynamic fields from rows
    Object.entries(rows).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          formDataToSend.append(`${key}[${index}]`, item);
        });
      } else {
        formDataToSend.append(key, value);
      }
    });

    // Send reply to backend
    try {
      const response = await http.post("/emailReply", formDataToSend);

      if (response.status === 200) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        setPatientHealthComment("");
        setFiles([]);
        setID("");
        // $('#reply').modal('hide'); // Uncomment if using jQuery modal
      } else if (response.status === 400) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (error) {
      console.error("Error sending email reply:", error);
      setAlert({ visible: true, message: "An error occurred", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // **************************** Email Reply Post Send Ends ****************************

  const fetchedData1 = async () => {
    try {
      const [emailData, replyData, hospitalResponse] = await Promise.all([
        http.get("/emailOnlineConsultation"),
        http.get("/email_reply"),
        http.get("/hospital"),
      ]);
      setEmail(emailData.data);
      setEmailReplyData(replyData.data);

      // Step 1: Remove hospitals with empty or invalid email addresses
      const validHospitals = hospitalResponse.data.filter(
        (hospital) =>
          Array.isArray(hospital.hospital_email) &&
          hospital.hospital_email.some((email) => email.email.trim() !== "")
      );

      // Step 2: Filter hospitals that contain at least one "Report" OR one "Online Consultation" email
      const filteredHospitals = validHospitals
        .filter((hospital) =>
          hospital.hospital_email.some(
            (email) =>
              email.email_type === "Report" ||
              email.email_type === "Online Consultation"
          )
        )
        .map((hospital) => ({
          ...hospital,
          hospital_email: hospital.hospital_email.filter(
            (email) =>
              (email.email_type === "Report" ||
                email.email_type === "Online Consultation") &&
              email.email.trim() !== "" // Ensure email is not empty
          ),
        }));

      setHospitals(filteredHospitals);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchedData1();
  }, []);

  const fetchedData = async () => {
    try {
      const response = await http.get("/status");
      const { data } = response;
      setStatus(data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchedData();
    // Load persisted status colors from localStorage
    const persistedColors =
      JSON.parse(localStorage.getItem("statusColors")) || {};
    const updatedData = filteredData.map((item) => ({
      ...item,
      patient_status: persistedColors[item.unique_id] || item.patient_status,
    }));
    setFilteredData(updatedData);
  }, []);

  const statusOptions = useMemo(
    () =>
      status
        .sort((a, b) => a.status_name.localeCompare(b.status_name))
        .map((ele) => ({
          label: ele.status_name,
          value: ele.status_name,
        })),
    [status]
  );

  useEffect(() => {
    // Close dropdown when clicked outside
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setBadgeClick(false);
        setSelectedRow(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const postDelete = async (url, obj) => {
    try {
      const response = await http.deleteApi(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setUpdate(true);
      } else if (response.status === 400) {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        swal("Oops", ex.response.data.message, "error");
      } else {
        swal("Error", "An error occurred while deleting the data", "error");
      }
    }
  };

  const handleStatus = useCallback((row) => {
    setSelectedRow(row);
    setSelectedRow1(row);
    setBadgeClick(true);
  }, []);

  const handleDelete = async (id) => {
    try {
      const confirmDelete = await swal({
        title: "Are you sure?",
        text: "Do you want to delete data?",
        icon: "warning",
        buttons: true,
        dangerMode: true,
      });

      if (confirmDelete) {
        await postDelete(`/online_consultation/${id}`, { id });
      }
    } catch (error) {
      swal("Error", "An error occurred while deleting the data", "error");
    }
  };

  const handleEdit = (id) => {
    onHanldeEdit(id);
  };

  const handlePDF = async (rowData) => {
    try {
      const fndData = hospital.find(
        (ele) => ele.hospital_name === rowData.consultation_hospital
      );
      const selectedCompany = company[0];

      if (selectedCompany || fndData) {
        rowData = {
          ...rowData,
          hospital_id: fndData?.hospital_id || null,
          company_name: selectedCompany?.company_name || null,
          company_contact: selectedCompany?.company_contact || null,
          company_whatsapp:
            selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
          company_whatsapps: selectedCompany?.company_whatsapp || null,
          company_address: selectedCompany?.company_address || null,
          company_website: selectedCompany?.company_website || null,
          company_email: selectedCompany?.company_email?.[0]?.email || null,
        };
      }
      // Generate the PDF content
      const content = await GeneratePDF(rowData);

      // Open a new tab, write content, and print
      const newTab = window.open("", "_blank");
      if (newTab) {
        newTab.document.write(content);
        newTab.document.close();
        setTimeout(() => {
          newTab.print();
        }, 2000);
        // newTab.print();
      } else {
        swal("Oops", "Could not open a new tab. Please allow popups.", "error");
        return; // Exit if the tab couldn't be opened
      }

      // // Ensure the backend API endpoint is correct and accessible
      // const response = await http.post('/save_pdf', {
      //     moduleName: 'Online Consultation',
      //     htmlContent: content,
      //     patientId: rowData.patient_id,
      //     patientName: rowData.patient_name,
      //     patientDepartment: rowData.patient_department,
      //     patientCountry: rowData.patient_country,
      //     hospitalName: rowData.consultation_hospital
      // });
    } catch (ex) {
      swal("Oops", "An error occurred", "error");
    }
  };

  const putData = async (url, obj) => {
    try {
      const response = await http.put(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        // dispatch(consultationActions.updateConsultation(obj));
        // document.getElementById("edit-appointment").classList.remove("show");
        // swal("Success!", response.data.message, "success");
        // Close the modal after a successful submission**************************
        $("#status").modal("hide");
      } else {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      swal("Oops", ex.response.data.message, "error");
    }
  };

  const handleStatusSelect = (selectedOption) => {
    if (!selectedRow) return;

    const updatedRowData = {
      ...selectedRow,
      patient_status: selectedOption.value,
    };

    const updatedData = filteredData.map((item) =>
      item.unique_id === selectedRow.unique_id ? updatedRowData : item
    );

    setFilteredData(updatedData);
    const selectedStatus = status.find(
      (status) => status.status_name === selectedOption.value
    );

    const assignButton = document.querySelector(
      `#assign-button-${selectedRow.unique_id}`
    );
    if (assignButton) {
      assignButton.style.backgroundColor = selectedStatus
        ? selectedStatus.hex_code
        : "";
    }

    // Persist the status color to localStorage
    const persistedColors =
      JSON.parse(localStorage.getItem("statusColors")) || {};
    persistedColors[selectedRow.unique_id] = selectedOption.value;
    localStorage.setItem("statusColors", JSON.stringify(persistedColors));

    // Update the appointment only if there is a matching entry in the appointment array
    const currentAppointment = appointment.find(
      (ele) => ele.unique_id === selectedRow.unique_id
    );
    const currentConsultation = consultation.find(
      (ele) => ele.unique_id === selectedRow.unique_id
    );

    if (appointment.length > 0 && currentAppointment) {
      if (currentAppointment.doctor_date) {
        const appointmentDate = new Date(currentAppointment.doctor_date);
        const updatedFormData1 = {
          ...updatedRowData,
          doctor_date: appointmentDate,
        };
        putData(`/appointment/${selectedRow.unique_id}`, updatedFormData1);
      }
    }
    if (consultation.length > 0 && currentConsultation) {
      if (currentConsultation.consultation_date) {
        const consultationDate = new Date(
          currentConsultation.consultation_date
        );
        const updatedRowData1 = {
          ...updatedRowData,
          consultation_date: consultationDate,
        };
        putData(
          `/online_consultation/${selectedRow.unique_id}`,
          updatedRowData1
        );
      }
    }
    putData(`/patientEditById/${selectedRow.unique_id}`, updatedRowData);

    setBadgeClick(false);
    setSelectedRow(null);
    setUpdate(true);
  };

  const columns = [
    {
      name: "Request Date",
      selector: (row) => {
        if (row.request_date) {
          const dateTime = new Date(row.request_date);
          const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString(
            "default",
            { month: "short" }
          )}-${dateTime.getFullYear()}`;
          const formattedTime = `${dateTime.getHours()}:${
            dateTime.getMinutes() < 10 ? "0" : ""
          }${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? "PM" : "AM"}`;
          return (
            <>
              <div>{formattedDate}</div>
              <div>{formattedTime}</div>
            </>
          );
        }
        return "";
      },
      sortable: true,
      wrap: true,
    },
    {
      name: "Patient Name",
      selector: (row) => row.patient_name,
      sortable: true,
      wrap: true,
    },
    {
      name: "Department",
      selector: (row) => row.patient_department,
      sortable: true,
      wrap: true,
    },
    {
      name: "Doctor",
      selector: (row) => (row.doctor_name1 ? `Dr. ${row.doctor_name1}` : ""),
      sortable: true,
      wrap: true,
    },
    {
      name: "Date & Time",
      selector: (row) => {
        const dateTime = new Date(row.consultation_date);
        const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString(
          "default",
          { month: "short" }
        )}-${dateTime.getFullYear()}`;
        const formattedTime = `${dateTime.getHours()}:${
          dateTime.getMinutes() < 10 ? "0" : ""
        }${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? "PM" : "AM"}`;
        return (
          <>
            <div>{formattedDate}</div>
            <div>{formattedTime}</div>
          </>
        );
      },
      sortable: true,
      wrap: true,
    },
    {
      name: "Status",
      cell: (row) => (
        <>
          {badgeClick &&
          selectedRow1 &&
          selectedRow1.unique_id === row.unique_id ? (
            <div ref={dropdownRef}>
              <Select
                styles={customStyles2}
                options={statusOptions}
                value={statusOptions.find(
                  (option) => option.value === row.patient_status
                )}
                onChange={handleStatusSelect}
                onClick={() => handleStatus(row)}
                menuPortalTarget={document.body}
                menuPosition="fixed"
              />
            </div>
          ) : row.patient_status ? (
            <button
              id={`assign-button-${row.unique_id}`}
              className={`btn default badge statusBadge ${row.patient_status} text-white`}
              // data-toggle="modal"
              // data-target="#assign-status"
              data-toggle="modal"
              data-target="#status"
              onClick={() => handleStatus(row)}
              style={{
                backgroundColor: status.find(
                  (status) => status.status_name === row.patient_status
                )?.hex_code,
              }}
            >
              {row.patient_status}
            </button>
          ) : (
            <span
              id={`assign-button-${row.unique_id}`}
              className={`badge badge-dark statusBadge ${row.patient_status}`}
              // data-toggle="modal"
              // data-target="#assign-status"
              data-toggle="modal"
              data-target="#status"
              onClick={() => handleStatus(row)}
              style={{
                backgroundColor: status.find(
                  (status) => status.status_name === row.patient_status
                )?.hex_code,
              }}
            >
              Change Status
            </span>
          )}
        </>
      ),
      sortable: false,
    },
    // {
    //     name: "Received From Hospital",
    //     selector: row => {
    //         // Regular expression to match the PRN code
    //         const regex = /PRN-\w+/;

    //         // Iterate through the emails array to check for the conditions
    //         const showIcon = email.some(emailObj => {
    //             // Check if hospital_name matches
    //             const hasMatchingHospital = emailObj.hospital_name === row.consultation_hospital;

    //             // Filter email responses that contain a PRN code
    //             const hasMatchingPrnCode = emailObj.email_response.some(response => {
    //                 const subject = response.subject;
    //                 const match = subject.match(regex);

    //                 if (match) {
    //                     const prnCode = match[0]; // Extracted PRN code
    //                     return prnCode === row.patient_id; // Check if prnCode matches row.patient_id
    //                 }
    //                 return false; // No PRN code or does not match row.patient_id
    //             });

    //             // Return true if both hospital_name and PRN code match
    //             return hasMatchingHospital && hasMatchingPrnCode;
    //         });

    //         return (
    //             <div key={row.consultation_hospital}>
    //                 {showIcon && (
    //                     <a data-toggle="collapse" data-target="#response" onClick={() => handleResponse(row)} style={{ cursor: 'pointer' }}>
    //                         <i className="fal fa-external-link-square mr-1"></i>
    //                     </a>
    //                 )}
    //                 {row.consultation_hospital}
    //             </div>
    //         );
    //     },
    //     sortable: true
    // },
    {
      name: "Received From Hospital",
      selector: (row) => {
        const regex = /PRN-\w+/; // regex for PRN code

        const showIcon = email.some((emailObj) => {
          return emailObj.email_response.some((response) => {
            const subject = response.subject;

            // ✅ Extract PRN
            const prnMatch = subject.match(regex);

            // ✅ Department check using includes (no split needed)
            const departmentMatch = subject
              .toLowerCase()
              .includes(row.patient_department.toLowerCase());

            if (prnMatch && departmentMatch) {
              const prnCode = prnMatch[0]; // e.g. PRN-W3E3S3

              return (
                response.hospital_name === row.consultation_hospital && // ✅ hospital_name check
                prnCode === row.patient_id && // ✅ PRN match
                departmentMatch // ✅ Department match (substring match)
              );
            }
            return false;
          });
        });

        return (
          <div key={row.consultation_hospital}>
            {showIcon && (
              <a
                data-toggle="collapse"
                data-target="#response"
                onClick={() => handleResponse(row)}
                style={{ cursor: "pointer" }}
              >
                <i className="fal fa-external-link-square mr-1"></i>
              </a>
            )}
            {row.consultation_hospital}
          </div>
        );
      },
      sortable: true,
      wrap: true,
    },
    // {
    //     name: "Action",
    //     cell: row => {
    //         // Regular expression to match the PRN code
    //         const regex = /PRN-\w+/;

    //         // Iterate through the emails array to check for the conditions
    //         const showIcon = email.some(emailObj => {
    //             // Check if hospital_name matches
    //             const hasMatchingHospital = emailObj.hospital_name === row.consultation_hospital;

    //             // Filter email responses that contain a PRN code
    //             const hasMatchingPrnCode = emailObj.email_response.some(response => {
    //                 const subject = response.subject;
    //                 const match = subject.match(regex);

    //                 if (match) {
    //                     const prnCode = match[0]; // Extracted PRN code
    //                     return prnCode === row.patient_id; // Check if prnCode matches row.patient_id
    //                 }
    //                 return false; // No PRN code or does not match row.patient_id
    //             });

    //             // Return true if both hospital_name and PRN code match
    //             return hasMatchingHospital && hasMatchingPrnCode;
    //         });

    //         return (
    //             <>
    //                 {/* Show Resend button if no response yet */}
    //                 {!showIcon && (
    //                     <button
    //                         className="btn btn-view btn-xs mr-1"
    //                         onClick={() => handleResendEmail(row)}
    //                         disabled={loadingRow === row.unique_id}
    //                     >
    //                         {loadingRow === row.unique_id ? (
    //                             <span className="spinner-border spinner-border-sm"></span>
    //                         ) : (
    //                             <i className="fas fa-undo"></i>
    //                         )}
    //                     </button>
    //                 )}
    //                 <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handlePDF(row)}>
    //                     <i className="far fa-file-pdf"></i>
    //                 </a>
    //                 <a href="javascript:void(0);" data-toggle="collapse" data-target="#edit-appointment" className="btn btn-edit btn-xs mr-1" onClick={() => handleEdit(row.unique_id)}>
    //                     <i className="fa fa-pencil"></i>
    //                 </a>
    //                 {decoded && ["Super Admin"].includes(decoded.user_role) && (
    //                     <a href="javascript:void(0);" className="btn btn-delete btn-xs" onClick={() => handleDelete(row.unique_id)}>
    //                         <i className="fad fa-trash"></i>
    //                     </a>
    //                 )}
    //             </>
    //         );
    //     },
    // }
    {
      name: "Action",
      cell: (row) => {
        // Regex for PRN code
        const regexPRN = /PRN-\w+/;

        const showIcon = email.some((emailObj) => {
          return emailObj.email_response.some((response) => {
            const subject = response.subject;

            // ✅ Extract PRN Code
            const prnMatch = subject.match(regexPRN);

            // ✅ Department match without split (direct substring match, case-insensitive)
            const departmentMatch = subject
              .toLowerCase()
              .includes(row.patient_department.toLowerCase());

            if (prnMatch && departmentMatch) {
              const prnCode = prnMatch[0]; // e.g. PRN-W3E3S3

              return (
                response.hospital_name === row.consultation_hospital && // hospital match
                prnCode === row.patient_id && // PRN match
                departmentMatch // department match
              );
            }
            return false;
          });
        });

        return (
          <>
            {/* Show Resend button if no response yet */}
            {!showIcon && (
              <button
                className="btn btn-view btn-xs mr-1"
                onClick={() => handleResendEmail(row)}
                disabled={loadingRow === row.unique_id}
              >
                {loadingRow === row.unique_id ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  <i className="fas fa-undo"></i>
                )}
              </button>
            )}

            {/* PDF generation button */}
            <a
              href="javascript:void(0);"
              className="btn btn-view btn-xs mr-1"
              onClick={() => handlePDF(row)}
            >
              <i className="far fa-file-pdf"></i>
            </a>

            {/* Edit button */}
            <a
              href="javascript:void(0);"
              data-toggle="collapse"
              data-target="#edit-appointment"
              className="btn btn-edit btn-xs mr-1"
              onClick={() => handleEdit(row.unique_id)}
            >
              <i className="fa fa-pencil"></i>
            </a>

            {/* Delete button for Super Admin */}
            {decoded && ["Super Admin"].includes(decoded.user_role) && (
              <a
                href="javascript:void(0);"
                className="btn btn-delete btn-xs"
                onClick={() => handleDelete(row.unique_id)}
              >
                <i className="fad fa-trash"></i>
              </a>
            )}
          </>
        );
      },
    },
  ];

  const customStyles2 = {
    control: (provided) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
      width: "120px", // Adjusted width to match status badges
      marginBottom: "4px",
      textAlign: "center", // Center text within the control
    }),
    menu: (provided) => ({
      ...provided,
      marginTop: 0,
      borderRadius: 0,
      border: "1px solid #ccc",
      boxShadow: "none",
    }),
    menuList: (provided) => ({
      ...provided,
      padding: 0,
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused ? "#009788" : "#fff",
      color: "#333",
    }),
  };

  const customStyles = {
    headRow: {
      style: {
        fontWeight: "bold",
        backgroundImage: "linear-gradient(to right, #009687 51%, #104099 100%)",
        color: "white",
        minHeight: "43px",
        borderBottomWidth: "0px",
      },
    },
    headCells: {
      style: {
        "&:last-child": {
          width: "200px !important",
          maxWidth: "200px !important",
          minWidth: "200px !important",
          textAlign: "right !important",
          justifyContent: "flex-end !important",
        },
        "&:nth-last-child(3)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        borderRight: "1px solid #e0e0e0", // Right border color
        borderLeft: "1px solid #edeeee", // Left border color
      },
    },
    cells: {
      style: {
        "&:last-child": {
          width: "200px !important",
          maxWidth: "200px !important",
          minWidth: "200px !important",
          textAlign: "right !important",
          justifyContent: "flex-end !important",
        },
        "&:nth-last-child(3)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        borderRight: "1px solid #e0e0e0", // Right border color
        borderLeft: "1px solid #edeeee", // Left border color
      },
    },
    rows: {
      style: {
        "&:nth-of-type(odd)": {
          backgroundColor: "#e8faf5", // Odd row background color
        },
        "&:nth-of-type(even)": {
          backgroundColor: "#006a693d", // Even row background color
        },
      },
    },
  };

  const inputStyles = {
    width: "100%",
    boxSizing: "border-box",
    appearance: "none",
    WebkitAppearance: "none", // Ensures consistent appearance on iOS Safari
    maxWidth: "100%",
  };

  return (
    <>
      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              <DataTable
                columns={columns}
                data={filteredData}
                pagination
                paginationPerPage={50} // Set default number of rows per page to 200
                paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                selectableRowsHighlight
                highlightOnHover
                subHeader
                fixedHeader
                subHeaderComponent={
                  <input
                    type="text"
                    className="form-control w-25"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                }
                customStyles={customStyles}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 Collapse */}
      <div className="collapse" id="response">
        <div className="row">
          {email.length > 0 &&
            email.map((ele, idx) => {
              // Check if hospital_name matches
              const hasMatchingHospital = ele.hospital_name === nameOfHospital;

              // If hospital name matches, proceed to filter email responses by PRN code
              if (hasMatchingHospital) {
                const filteredResponses = ele.email_response.filter(
                  (response) => {
                    const subject = response.subject;

                    const prnMatch = subject.match(/PRN-\w+/);

                    if (prnMatch) {
                      const prnCode = prnMatch[0]; // e.g. PRN-E3D3G2

                      // Department ko `includes` se check karenge
                      const hasDepartment = subject.includes(
                        rows.patient_department
                      );

                      if (hasDepartment) {
                        return (
                          prnCode === hospMatch && // ✅ PRN match
                          response.hospital_name === nameOfHospital // ✅ Hospital match inside response
                        );
                      }
                    }
                    return false;
                  }
                );
                // Render only if there are matching responses
                if (filteredResponses.length > 0) {
                  return filteredResponses.map((response, respIdx) => {
                    const dateTime = new Date(response.date);
                    const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString(
                      "default",
                      { month: "short" }
                    )}-${dateTime.getFullYear()}`;
                    const formattedTime = `${dateTime.getHours()}:${dateTime
                      .getMinutes()
                      .toString()
                      .padStart(2, "0")} ${
                      dateTime.getHours() >= 12 ? "PM" : "AM"
                    }`;

                    const email = extractEmail(response.from); // Extract email

                    return (
                      <React.Fragment key={`${idx}-${respIdx}`}>
                        {/* Response Card */}
                        <div className="col-12 col-md-12 col-xl-12">
                          <hr className="mt-0" />
                          <div className="card mb-4">
                            <div className="card-body">
                              <h5 className="d-inline-block mb-3">
                                Response From: <b>{ele.hospital_name}</b>
                              </h5>
                              <small
                                className="close text-muted al-small"
                                style={{ fontSize: "15px", fontWeight: "600" }}
                              >
                                {formattedDate}, <span>{formattedTime}</span>
                              </small>
                              <p
                                dangerouslySetInnerHTML={{
                                  __html: response.body,
                                }}
                              />

                              <div className="row">
                                <div className="col-6">
                                  <a
                                    href={`https://wa.me/${mobileNum}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-view btn-xs mr-1"
                                  >
                                    <i className="fab fa-whatsapp"></i>
                                  </a>
                                  <a
                                    href="javascript:void(0);"
                                    data-target="#reply"
                                    data-toggle="modal"
                                    className="btn btn-delete btn-xs mr-1"
                                    onClick={() => {
                                      setEmailReply(
                                        extractEmail(response.from)
                                      );
                                      setHospitalsName(ele.hospital_name);
                                      setEmailID(ele.email_id);
                                      setID(response.id);
                                    }}
                                  >
                                    <i className="far fa-envelope"></i>
                                  </a>
                                </div>
                                <div className="col-6">
                                  <button
                                    onClick={() => {
                                      setEmailReply(
                                        extractEmail(response.from)
                                      );
                                      setHospitalsName(ele.hospital_name);
                                      setEmailID(ele.email_id);
                                      setID(response.id);
                                    }}
                                    data-target="#reply"
                                    data-toggle="modal"
                                    className="btn btn-default emailReply float-right"
                                    style={{
                                      boxShadow:
                                        "0px 2px 8px 1px rgb(0 0 0 / 15%)",
                                      border: "1px solid #cbcbcb",
                                    }}
                                  >
                                    <i className="fal fa-reply"></i> &nbsp;
                                    Reply
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Attachments Card */}
                        <div className="col-12 col-md-12 col-xl-12">
                          <div className="card mb-4">
                            <div className="card-body">
                              <h5 className="card-title">Attachments</h5>
                              <div className="row social-image-row gallery">
                                {/* {response.attachments.length > 0 ? response.attachments.map((attachment, index) => (
                                                                <div className="col-6 col-md-4 col-lg-3" key={index}>
                                                                    {attachment.endsWith('.pdf') ? (
                                                                        <a href={attachment} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
                                                                            <div className="pdf-icon">
                                                                                <img src="/src/assets/pdfImg/pdfIcon.png" width="10%" height="10%" alt="PDF Icon" />
                                                                            </div>
                                                                            <div style={{ marginTop: '5px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{attachment.split('/').pop()}</div>
                                                                        </a>
                                                                    ) : (
                                                                        <a href={attachment} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
                                                                            <div className="img-icon">
                                                                                <img src="/src/assets/pdfImg/imgIcon.png" width="10%" height="10%" alt="IMG Icon" />
                                                                            </div>
                                                                            <div style={{ marginTop: '5px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{attachment.split('/').pop()}</div>
                                                                        </a>
                                                                    )}
                                                                </div>
                                                            )) : <p>No attachments available</p>} */}

                                {response.attachments &&
                                  response.attachments.length > 0 &&
                                  response.attachments.map(
                                    (attachment, index) => {
                                      const isPDF = attachment.filename
                                        .toLowerCase()
                                        .endsWith(".pdf");

                                      return (
                                        <div
                                          className="col-6 col-md-4 col-lg-3"
                                          key={index}
                                        >
                                          <a
                                            href={attachment.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                              display: "block",
                                              textDecoration: "none",
                                              color: "inherit",
                                            }}
                                          >
                                            <div
                                              className={
                                                isPDF ? "pdf-icon" : "img-icon"
                                              }
                                            >
                                              {isPDF ? (
                                                <img
                                                  src={pdfIcon}
                                                  alt="PDF Preview"
                                                  width="10%"
                                                  height="10%"
                                                />
                                              ) : (
                                                <img
                                                  src={imgIcon}
                                                  alt={attachment.filename}
                                                  width="10%"
                                                  height="10%"
                                                />
                                              )}
                                            </div>
                                            <div
                                              style={{
                                                marginTop: "5px",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                              }}
                                            >
                                              {attachment.filename.length > 20
                                                ? `${attachment.filename.substring(
                                                    0,
                                                    20
                                                  )}...`
                                                : attachment.filename}
                                            </div>
                                          </a>
                                        </div>
                                      );
                                    }
                                  )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {email_reply && email_reply.length > 0 && (
                          <>
                            {email_reply
                              .filter((reply) => reply.id === response.id)
                              .map((reply, replyIdx) => {
                                const dateTimeReply = new Date(
                                  reply.reply_date
                                );
                                const formattedDateReply = `${dateTimeReply.getDate()}-${dateTimeReply.toLocaleString(
                                  "default",
                                  { month: "short" }
                                )}-${dateTimeReply.getFullYear()}`;
                                const formattedTimeReply = `${dateTimeReply.getHours()}:${
                                  dateTimeReply.getMinutes() < 10 ? "0" : ""
                                }${dateTimeReply.getMinutes()} ${
                                  dateTimeReply.getHours() >= 12 ? "PM" : "AM"
                                }`;

                                return (
                                  <>
                                    {/* Reply Card */}
                                    <div className="col-12 col-md-12 col-xl-12">
                                      <div className="card mb-4">
                                        <div className="card-body">
                                          <h5 className="d-inline-block mb-3">
                                            Reply
                                          </h5>
                                          <small
                                            className="close text-muted al-small"
                                            style={{
                                              fontSize: "15px",
                                              fontWeight: "600",
                                            }}
                                          >
                                            {formattedDateReply},{" "}
                                            <span>{formattedTimeReply}</span>
                                          </small>
                                          <p>{reply.patient_health_comment}</p>
                                          {reply.patient_upload_photo &&
                                            reply.patient_upload_photo.length >
                                              0 && (
                                              <>
                                                <hr />
                                                <div className="row social-image-row gallery">
                                                  {reply.patient_upload_photo.map(
                                                    (attachment, subIndex) => {
                                                      // const isPDF = attachment.endsWith(".pdf");
                                                      // const iconSrc = isPDF
                                                      //     ? "/src/assets/pdfImg/pdfIcon.png"
                                                      //     : "/src/assets/pdfImg/imgIcon.png";
                                                      // const iconAlt = isPDF ? "PDF Icon" : "IMG Icon";

                                                      // return (
                                                      //     <div className="col-6 col-md-4 col-lg-3" key={`${replyIdx}-${subIndex}`}>
                                                      //         <a
                                                      //             href={attachment}
                                                      //             target="_blank"
                                                      //             rel="noopener noreferrer"
                                                      //             style={{
                                                      //                 display: "block",
                                                      //                 textDecoration: "none",
                                                      //                 color: "inherit",
                                                      //             }}
                                                      //         >
                                                      //             <div className={isPDF ? "pdf-icon" : "img-icon"}>
                                                      //                 <img src={iconSrc} width="10%" height="10%" alt={iconAlt} />
                                                      //             </div>
                                                      //             <div
                                                      //                 style={{
                                                      //                     marginTop: "5px",
                                                      //                     overflow: "hidden",
                                                      //                     textOverflow: "ellipsis",
                                                      //                 }}
                                                      //             >
                                                      //                 {attachment.split("/").pop()}
                                                      //             </div>
                                                      //         </a>
                                                      //     </div>
                                                      // );
                                                      const isPDF =
                                                        attachment.filename
                                                          .toLowerCase()
                                                          .endsWith(".pdf");

                                                      return (
                                                        <div
                                                          className="col-6 col-md-4 col-lg-3"
                                                          key={`${replyIdx}-${subIndex}`}
                                                        >
                                                          <a
                                                            href={
                                                              attachment.url
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                              display: "block",
                                                              textDecoration:
                                                                "none",
                                                              color: "inherit",
                                                            }}
                                                          >
                                                            <div className="preview-wrapper">
                                                              {isPDF ? (
                                                                <img
                                                                  src={pdfIcon}
                                                                  alt="PDF Preview"
                                                                  width="10%"
                                                                  height="10%"
                                                                />
                                                              ) : (
                                                                <img
                                                                  src={imgIcon}
                                                                  alt={
                                                                    attachment.filename
                                                                  }
                                                                  width="10%"
                                                                  height="10%"
                                                                />
                                                              )}
                                                            </div>
                                                            <div
                                                              style={{
                                                                marginTop:
                                                                  "5px",
                                                                overflow:
                                                                  "hidden",
                                                                textOverflow:
                                                                  "ellipsis",
                                                                whiteSpace:
                                                                  "nowrap",
                                                              }}
                                                            >
                                                              {attachment
                                                                .filename
                                                                .length > 20
                                                                ? `${attachment.filename.substring(
                                                                    0,
                                                                    20
                                                                  )}...`
                                                                : attachment.filename}
                                                            </div>
                                                          </a>
                                                        </div>
                                                      );
                                                    }
                                                  )}
                                                </div>
                                              </>
                                            )}
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                );
                              })}
                          </>
                        )}
                      </React.Fragment>
                    );
                  });
                }
                return null; // Return null if no matching responses
              }
              return null; // Return null if no matching hospital name
            })}
        </div>
      </div>

      {/* Row 3 Collapse Ends */}

      {/* Reply Modal Starts*/}
      <div className="modal" id="reply" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-body card">
              <form encType="multipart/form-data">
                <div className="form-row">
                  <div className="col-10">
                    <h4 className="d-inline-block mb-3">Reply To Hospital</h4>
                  </div>
                  <div className="col-2">
                    <button
                      type="button"
                      className="close"
                      data-dismiss="modal"
                    >
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                </div>
                <img
                  src="/src/assets/al-images/line.svg"
                  width="100%"
                  height="3px"
                  className="separator mb-3"
                  alt="Separator"
                />
                <div className="form-row">
                  <div className="col-12 form-group">
                    <label htmlFor="">
                      <i className="fad fa-comment-alt-plus mr-1"></i> Patient
                      Online Consultation Request
                    </label>
                    <textarea
                      className="form-control"
                      placeholder=""
                      cols="10"
                      rows="5"
                      value={patient_health_comment}
                      onChange={(e) => setPatientHealthComment(e.target.value)}
                    ></textarea>
                  </div>
                </div>
                <div className="form-row">
                  <div className="col-12 form-group">
                    <label htmlFor="">
                      <i className="far fa-upload mr-1"></i> Upload Patient
                      Document
                    </label>
                    <div {...getRootProps({ className: "dropzone" })}>
                      <input {...getInputProps()} />
                      <p>Patient Health Condition and Reports</p>
                      <div className="row p-3">{thumbs}</div>
                    </div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="col-12 form-group">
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
                              <i className="fas fa-exclamation-circle"></i>{" "}
                              Error!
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
                </div>
                <div className="form-row d-flex justify-content-center">
                  <div className="col-sm-12 text-center">
                    <button
                      className="btn btn-primary mr-2"
                      onClick={handleReply}
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm"></span>
                      ) : (
                        "Send Email"
                      )}
                    </button>
                    {!loading && (
                      <button
                        className="btn btn-outline-danger"
                        data-dismiss="modal"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      {/* Reply Modal Ends*/}

      {/* <!-- Modal -->
            {/* Modal Starts*/}
      <div className="modal" id="status" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-body card">
              <div className="form-row">
                <div className="col-10">
                  <h4 className="d-inline-block mb-3">Update Status</h4>
                </div>
                <div className="col-2">
                  <button type="button" className="close" data-dismiss="modal">
                    <span aria-hidden="true">&times;</span>
                  </button>
                </div>
              </div>
              <img
                src="/src/assets/al-images/line.svg"
                width="100%"
                height="3px"
                className="separator mb-3"
                alt="Separator"
              />
              <form>
                {/* Test mail form */}
                <div className="row">
                  <div className="col-12">
                    <label>
                      <i className="fad fa-comment-alt-plus mr-1"></i>Patient
                      Status
                    </label>
                  </div>
                  <div className="col-12">
                    <Select
                      // styles={customStyles1}
                      options={statusOptions}
                      value={statusOptions.find(
                        (option) => option.value === patient_status
                      )}
                      onChange={handlePatientStatusSelect}
                      onClick={() => handleStatus(row)}
                      // menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                      // menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                    />
                  </div>
                  {/* Patient Status Date Picker */}
                  <div className="col-12 mt-3">
                    <label htmlFor="status-date" className="form-label">
                      <i className="fad fa-calendar-alt mr-1"></i> Patient
                      Status Date & Time
                    </label>
                  </div>
                  <div className="col-12">
                    <input
                      type="date"
                      id="status-date"
                      className="form-control"
                      style={inputStyles}
                      value={statusDate}
                      onChange={handleDateChange}
                      required
                    />
                    {/* Display error if no date is selected */}
                    {errorDate && (
                      <small className="text-danger mt-2">{errorDate}</small>
                    )}
                  </div>
                  <div className="col-12 mt-3">
                    <label>
                      <i className="fad fa-comment-alt-plus mr-1"></i>Assistant
                      Comment
                    </label>
                  </div>
                  <div className="col-12">
                    <textarea
                      className="form-control"
                      placeholder="Enter Text..."
                      cols="10"
                      rows="5"
                      name="comment"
                      value={comment}
                      onChange={handleCommentChange}
                    ></textarea>
                    {commentError && (
                      <small className="text-danger">{commentError}</small>
                    )}
                  </div>
                  <div className="col-12 mt-3">
                    <label>
                      <i className="fad fa-comment-alt-plus mr-1"></i>Patient
                      Health Condition
                    </label>
                  </div>
                  <div className="col-12">
                    <textarea
                      className="form-control"
                      placeholder="Enter Text..."
                      cols="10"
                      rows="5"
                      name="patientHealth"
                      value={patientHealth}
                      onChange={handleCommentChange}
                    ></textarea>
                    {patientHealthError && (
                      <small className="text-danger">
                        {patientHealthError}
                      </small>
                    )}
                    {generalError && (
                      <small className="text-danger">{generalError}</small>
                    )}
                  </div>

                  <div className="col-12 mt-3">
                    <button
                      type="button"
                      className="btn btn-primary btn-md float-right mt-1"
                      onClick={handleStatusSubmit}
                    >
                      Update
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Ends*/}
    </>
  );
}

export default ConsultationTable;
