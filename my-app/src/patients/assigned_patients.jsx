import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import http from "../services/httpService";
import DataTable from "react-data-table-component";
import Select from "react-select";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Multiselect } from "multiselect-react-dropdown";
import { assignedActions } from "../../src/store/assignedPatientsSlice";
import { useDispatch, useSelector } from "react-redux";
import JoditEditor from "jodit-react";
// Importing images
import whatsappIcon from "../assets/ChatApp_Icons/whatsapp_icon.svg";
import wechatIcon from "../assets/ChatApp_Icons/wechat_icon.svg";
import telegramIcon from "../assets/ChatApp_Icons/telegram_icon.svg";
import phoneIcon from "../assets/ChatApp_Icons/phone_icon.svg";
import viberIcon from "../assets/ChatApp_Icons/viber-icon.svg";
import messengerIcon from "../assets/ChatApp_Icons/facebook_messenger_icon.svg";
import imoIcon from "../assets/ChatApp_Icons/2_imo_icon.svg";
import botimIcon from "../assets/ChatApp_Icons/botim_icon_2.svg";
import { useDropzone } from "react-dropzone";
import GeneratePDF from "./generatePDF";
import html2pdf from "html2pdf.js";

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

const PatientTable = ({ decoded }) => {
  const [formData, setFormData] = useState({
    test_mail_email: "",
    mailtemplate_subject: "",
    mailtemplate_paragraph: "",
  });
  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const data = useSelector((store) => store.assigned);

  const [patient_status, setPatientStatus] = useState("");
  const [patientHealth, setPatientHealth] = useState("");
  const [assistantComment, setAssistantComment] = useState([]);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [patientHealthError, setPatientHealthError] = useState("");
  const [commentedBy, setCommentedBy] = useState("");
  const [generalError, setGeneralError] = useState("");
  const location = useLocation();

  const [filteredData, setFilteredData] = useState(data);
  const [filteredData1, setFilteredData1] = useState([]);
  const [search, setSearch] = useState("");
  const [search1, setSearch1] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState([]);
  const [assignedByMe, setAssignedByMe] = useState([]);

  const [hospital, setHospital] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedRow1, setSelectedRow1] = useState(null);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [selHosp, setSelHosp] = useState([]);
  const [company, setCompany] = useState([]);
  const [hospId, setHospId] = useState({});
  const [badgeClick, setBadgeClick] = useState(false);
  const dropdownRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [isDataUpdated, setIsDataUpdated] = useState(false);
  const navigate = useNavigate();
  const [assign, setAssign] = useState([]);
  const [appointment, setAppointment] = useState([]);
  const [consultation, setConsultation] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // State to track active tab
  const arrayData = [
    {
      value: "WhatsApp",
      label: (
        <>
          <img className="callingIcon mr-2" src={whatsappIcon} alt="WhatsApp" />{" "}
          WhatsApp
        </>
      ),
    },
    {
      value: "WeChat",
      label: (
        <>
          <img className="callingIcon mr-2" src={wechatIcon} alt="WeChat" />{" "}
          WeChat
        </>
      ),
    },
    {
      value: "Telegram",
      label: (
        <>
          <img className="callingIcon mr-2" src={telegramIcon} alt="Telegram" />{" "}
          Telegram
        </>
      ),
    },
    {
      value: "Phone",
      label: (
        <>
          <img className="callingIcon mr-2" src={phoneIcon} alt="Phone" /> Phone
        </>
      ),
    },
    {
      value: "Viber",
      label: (
        <>
          <img className="callingIcon mr-2" src={viberIcon} alt="Viber" /> Viber
        </>
      ),
    },
    {
      value: "Messenger",
      label: (
        <>
          <img
            className="callingIcon mr-2"
            src={messengerIcon}
            alt="Messenger"
          />{" "}
          Messenger
        </>
      ),
    },
    {
      value: "IMO",
      label: (
        <>
          <img className="callingIcon mr-2" src={imoIcon} alt="IMO" /> IMO
        </>
      ),
    },
    {
      value: "Botim",
      label: (
        <>
          <img className="callingIcon mr-2" src={botimIcon} alt="Botim" /> Botim
        </>
      ),
    },
    {
      value: "Skype",
      label: (
        <>
          <img className="callingIcon mr-2" src={botimIcon} alt="Skype" /> Skype
        </>
      ),
    },
    {
      value: "Signal",
      label: (
        <>
          <img className="callingIcon mr-2" src={botimIcon} alt="Signal" />{" "}
          Signal
        </>
      ),
    },
  ];
  const [statusDate, setStatusDate] = useState("");
  const [errorDate, setDateError] = useState("");

  const config = useMemo(
    () => ({
      readonly: false, // all options from https://xdsoft.net/jodit/docs/
      height: 250, // Set the height for the editor
      toolbarSticky: false, // Optional: to control toolbar behavior
      statusbar: false, // Disable the status bar directly via config
      placeholder: "",
      enter: "DIV",
    }),
    []
  );

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setStatusDate(selectedDate);
    setDateError("");
  };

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

    // Reset general error when typing
    setGeneralError("");
  }, []);

  const handlePatientStatusSelect = (selectedOption) => {
    setPatientStatus(selectedOption.value);
  };

  useEffect(() => {
    if (selectedRow1 !== null) {
      setAssistantComment(selectedRow1.assistant_comment || []);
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
    setStatusDate(""); // Clear the comment
    setPatientHealth(""); // Clear the patient health condition
    setIsDataUpdated(true);
  };

  const fetchData1 = useCallback(async () => {
    try {
      const [consultationResponse, appointmentResponse] = await Promise.all([
        http.get("/online_consultation"),
        http.get("/appointment"),
      ]);

      setConsultation(consultationResponse.data);
      setAppointment(appointmentResponse.data);
    } catch (error) {
      console.error("Error fetching consultation or appointment data:", error);
    }
  }, []);

  useEffect(() => {
    fetchData1();
  }, [fetchData1]);

  const [patient_files, setFiles] = useState([]);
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

  const thumbs = patient_files.map((ele) => (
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

  const handleEdit = (unique_id) => {
    navigate("/edit_patient", { state: { id: unique_id } });
  };
  const handleProfile = (unique_id) => {
    navigate("/patient_profile", { state: { id: unique_id } });
  };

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

  const handleEmail = (emailID) => {
    setEmail(emailID);
  };

  useEffect(() => {
    if (email) {
      setFormData((prevData) => ({
        ...prevData,
        test_mail_email: email,
      }));
    }
  }, [email]);

  //***************************************** */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "", // Clear error on change
    }));
  };

  const postData1 = async (url, obj) => {
    try {
      const response = await http.post(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        // Close the modal after a successful submission**************************
        // $('#reply').modal('hide');
        window.location.reload();
      } else if (response.status === 400) {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      console.error(ex); // Log the exception
      swal("Oops", "An error occurred while processing your request", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll(formData);
    if (Object.keys(validationErrors).length === 0) {
      setLoading(true);

      // Create FormData object to handle file uploads
      const data = new FormData();
      data.append("test_mail_email", formData.test_mail_email);
      data.append("mailtemplate_subject", formData.mailtemplate_subject);
      data.append("mailtemplate_paragraph", formData.mailtemplate_paragraph);
      patient_files.forEach((file) => data.append("patient_files", file));

      try {
        await postData1("/testMail", data);
        setFormData({
          test_mail_email: "",
          mailtemplate_subject: "",
          mailtemplate_paragraph: "",
        });
        setFiles([]); // Clear files after successful upload
        setErrors({});
      } catch (error) {
        console.error(error);
        setErrors({ server: "An error occurred while submitting the form." });
      } finally {
        setLoading(false);
      }
    } else {
      setErrors(validationErrors);
    }
  };

  const validateAll = (formData) => {
    let errors = {};
    // Basic required field validation
    if (!formData.test_mail_email) {
      errors.test_mail_email = "E-mail is Required";
    } else if (!/\S+@\S+\.\S+/.test(formData.test_mail_email)) {
      errors.test_mail_email = "Invalid e-mail address";
    }
    if (!formData.mailtemplate_subject) {
      errors.mailtemplate_subject = "Subject is Required";
    }
    if (!formData.mailtemplate_paragraph) {
      errors.mailtemplate_paragraph = "Paragraph is Required";
    }
    return errors;
  };

  const fetchData = async (endpoint, callback) => {
    if (!endpoint) {
      return;
    }

    try {
      const response = await http.get(endpoint);
      const { data } = response;
      callback(data);
    } catch (error) {
      console.error(`Error fetching data from ${endpoint}:`, error);
    }
  };

  // useEffect(() => {
  //     fetchData("/userData", (userData) => {
  //         setAssign(userData.userData);

  //         fetchData("/patient_list", (patientData) => {
  //             const filteredPatientList = patientData.patientlist.filter(patient => patient.assign_to !== '');
  //             let finalFilteredList = [];

  //             if (decoded.user_role === 'Medical Assistant') {
  //                 finalFilteredList = filteredPatientList.filter(patient => {
  //                     return userData.userData.some(assignEntry =>
  //                         assignEntry.user_email === decoded.user_email &&
  //                         assignEntry.user_name === patient.assign_to
  //                     );
  //                 });
  //             } else if (['Hospital Coordinator', 'Data Manager', 'Super Admin', 'Admin'].includes(decoded.user_role)) {
  //                 finalFilteredList = filteredPatientList;
  //             }

  //             fetchData('/assignedByMe', (ele) => {
  //                 // Check the user role
  //                 if (decoded.user_role === 'Super Admin' || decoded.user_role === 'Admin') {
  //                     // Show all data without filtering for Super Admin or Admin
  //                     setAssignedByMe(ele);
  //                 } else {
  //                     // Filter the data for other roles
  //                     const filteredData = Array.isArray(ele)
  //                         ? ele.filter(item => item.assigned_person_email === decoded.user_email)
  //                         : [];
  //                     setAssignedByMe(filteredData);
  //                 }
  //             });

  //             // Fetch hospitals and filter based on hospital_email
  //             fetchData("/hospital", (hospitalData) => {
  //                 const filteredHospitals = hospitalData.filter(ele =>
  //                     ele.hospital_email &&
  //                     ele.hospital_email.length > 0 &&
  //                     ele.hospital_email[0].email !== ''
  //                 );

  //                 setHospital(filteredHospitals); // Set filtered hospitals
  //             });

  //             dispatch(assignedActions.allAssigned(finalFilteredList));
  //             setIsDataUpdated(false);
  //         });
  //     });

  //     fetchData("/status", setStatus);
  //     fetchData("/company", setCompany);
  // }, [isDataUpdated, dispatch]);
  useEffect(() => {
    fetchData("/userData", (userData) => {
      setAssign(userData.userData);

      fetchData("/patient_list", (patientData) => {
        let filteredPatientList = patientData.patientlist.filter(
          (patient) => patient.assign_to !== ""
        );

        // Check if a status is selected and filter based on that
        const selectedStatus = location.state?.status || null;
        const selectedDepartment = location.state?.department || null;
        const selectedHospitalResponse =
          location.state?.hospital_response || [];

        if (selectedStatus) {
          filteredPatientList = filteredPatientList.filter(
            (patient) => patient.patient_status === selectedStatus
          );
        }
        if (selectedDepartment) {
          filteredPatientList = filteredPatientList.filter(
            (patient) => patient.patient_department === selectedDepartment
          );
        }
        if (selectedHospitalResponse.length > 0) {
          const hospitalUniqueIds = selectedHospitalResponse.map(
            (hospital) => hospital.unique_id
          );
          filteredPatientList = filteredPatientList.filter((patient) =>
            hospitalUniqueIds.includes(patient.unique_id)
          );
        }

        let finalFilteredList = [];

        if (decoded.user_role === "Medical Assistant") {
          finalFilteredList = filteredPatientList.filter((patient) =>
            userData.userData.some(
              (assignEntry) =>
                assignEntry.user_email === decoded.user_email &&
                assignEntry.user_name === patient.assign_to
            )
          );
        } else if (
          [
            "Hospital Coordinator",
            "Data Manager",
            "Super Admin",
            "Admin",
          ].includes(decoded.user_role)
        ) {
          finalFilteredList = filteredPatientList;
        }

        // Update Redux and local state
        dispatch(assignedActions.allAssigned(finalFilteredList));
        setFilteredData(finalFilteredList);

        fetchData("/assignedByMe", (ele) => {
          if (
            decoded.user_role === "Super Admin" ||
            decoded.user_role === "Admin"
          ) {
            setAssignedByMe(ele); // Show all data for Super Admin and Admin
          } else {
            const filteredData = Array.isArray(ele)
              ? ele.filter(
                  (item) => item.assigned_person_email === decoded.user_email
                )
              : [];
            setAssignedByMe(filteredData);
          }
        });

        fetchData("/hospital", (hospitalData) => {
          const filteredHospitals = hospitalData.filter(
            (ele) =>
              ele.hospital_email &&
              ele.hospital_email.length > 0 &&
              ele.hospital_email[0].email !== ""
          );
          setHospital(filteredHospitals);
        });

        setIsDataUpdated(false);
      });
    });

    fetchData("/status", setStatus);
    fetchData("/company", setCompany);
  }, [isDataUpdated, dispatch, location.state]); // Added location.state for status changes

  const handleStatus = (row) => {
    setSelectedRow(row);
    setSelectedRow1(row);
    setCommentedBy(row.assign_to);
    setBadgeClick(true);
  };

  const postDelete = async (url, obj) => {
    try {
      const response = await http.deleteApi(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        dispatch(assignedActions.deleteAssigned(obj.id));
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

  const handleDelete = async (id) => {
    const confirmDelete = await swal({
      title: "Are you sure?",
      text: "Do you want to delete data?",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });

    if (confirmDelete) {
      postDelete(`/patientList/${id}`, { id });
    }
  };

  const handleAssignedByMeDelete = async (id) => {
    const confirmDelete = await swal({
      title: "Are you sure?",
      text: "Do you want to delete data?",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });

    if (confirmDelete) {
      postDelete(`/assignedByMe/${id}`, { id });
      setIsDataUpdated(true);
    } else {
      swal("Your data is safe!");
    }
  };

  const arrOptions = useMemo(
    () => arrayData.map(({ label, value }) => ({ label, value })),
    [arrayData]
  );

  const putData = async (url, obj) => {
    try {
      const response = await http.put(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        // Close the modal after a successful submission**************************
        $("#status").modal("hide");
        // dispatch(assignedActions.updateAssigned(obj));
        // document.getElementById("edit-appointment").classList.remove("show");
      } else {
        // swal("Oops", response.data.message, "error");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      // swal("Oops", ex.response.data.message, "error");
      setAlert({
        visible: true,
        message: ex.response.data.message,
        type: "error",
      });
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
        const updatedFormData = {
          ...updatedRowData,
          doctor_date: appointmentDate,
        };
        putData(`/appointment/${selectedRow.unique_id}`, updatedFormData);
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
        };
        putData(
          `/online_consultation/${selectedRow.unique_id}`,
          updatedPatient1
        );
      }
    }
    putData(`/patientEditById/${selectedRow.unique_id}`, updatedRowData);

    setBadgeClick(false);
    setSelectedRow(null);
    setIsDataUpdated(true);
  };

  useEffect(() => {
    // Load persisted status colors from localStorage when the component mounts
    const persistedColors =
      JSON.parse(localStorage.getItem("statusColors")) || {};
    // Loop through each row and set the background color based on the persisted status color
    filteredData.forEach((row) => {
      const assignButton = document.querySelector(
        `#assign-button-${row.unique_id}`
      );
      if (assignButton && persistedColors[row.unique_id]) {
        const selectedStatus = status.find(
          (status) => status.status_name === persistedColors[row.unique_id]
        );
        assignButton.style.backgroundColor = selectedStatus
          ? selectedStatus.hex_code
          : "";
      }
    });
  }, [filteredData, status]); // Ensure useEffect runs whenever filteredData or status changes

  const statusOptions = status
    .sort((a, b) => a.status_name.localeCompare(b.status_name))
    .map((ele) => ({
      label: ele.status_name,
      value: ele.status_name,
    }));

  useEffect(() => {
    fetchData();
  }, [selectedRow]);

  const handlePDF = async (rowData) => {
    try {
      const selectedCompany = company[0];

      if (selectedCompany) {
        rowData = {
          ...rowData,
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
    } catch (ex) {
      swal("Oops", "An error occurred", "error");
    }
  };

  const handleHospitalId = (row) => {
    setHospId(row);
  };

  const columns = [
    {
      name: "PRN",
      selector: (row) => row.patient_id,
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
      name: "Mobile",
      selector: (row) => {
        const handleCall = (selectedOption, formattedMobile) => {
          // const formattedMobile = mobile.replace(/\D/g, ''); // Ensure only digits are present
          switch (selectedOption) {
            case "WhatsApp":
              return `https://wa.me/${formattedMobile}`; // Opens WhatsApp chat with the number
            case "Telegram":
              return `https://t.me/${formattedMobile}`;
            case "WeChat":
              return `weixin://dl/chat?${formattedMobile}`; // Opens WeChat chat
            case "IMO":
              return `imo://call?number=${formattedMobile}`; // Opens IMO call interface
            case "Viber":
              return `viber://chat?number=${formattedMobile}`; // Opens Viber chat
            case "Messenger":
              return `fb-messenger://user/${formattedMobile}`; // Opens Facebook Messenger chat
            case "Botim":
              return `botim://chat?phone=${formattedMobile}`; // Opens Botim chat
            case "Signal":
              return `https://signal.me/#p/${formattedMobile}`;
            case "Skype":
              return `skype:${formattedMobile}?call`;
            default:
              return `tel:${formattedMobile}`; // Default: opens dialer with the number
          }
        };

        const [selectedOption, setSelectedOption] = useState("WhatsApp"); // default selection

        return (
          <>
            {row.patient_mobile}
            <div className="input-group">
              <div className="row no-gutters w-100">
                <div className="col-auto p-0">
                  <Select
                    styles={customStyles1}
                    options={arrOptions}
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                    value={{ label: selectedOption, value: selectedOption }}
                    onChange={(option) => setSelectedOption(option.value)}
                  />
                </div>
                <div className="col-auto pl-n2">
                  <a
                    href={handleCall(selectedOption, row.patient_mobile)}
                    type="button"
                    className="btn btn-primary default"
                    target="_blank"
                  >
                    <i className="fas fa-phone-alt"></i>
                  </a>
                </div>
              </div>
            </div>
          </>
        );
      },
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
                // Reduced width
              }}
            >
              {row.patient_status}
            </button>
          ) : (
            <button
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
                // width: '150px', // Reduced width
              }}
            >
              Change Status
            </button>
          )}
        </>
      ),
    },
    {
      name: "Action",
      cell: (row) => (
        <div className="">
          <a
            href="javascript:void(0);"
            className="btn btn-view btn-xs mr-1"
            onClick={() => handleProfile(row.unique_id)}
          >
            <i className="fad fa-eye"></i>
          </a>
          {/* <a href={`mailto:${row.patient_email}`} type="button" className="btn btn-delete btn-xs mr-1">
                        <i className="fad fa-envelope"></i>
                    </a> */}
          <a
            href="javascript:void(0);"
            className="btn btn-view btn-xs mr-1"
            onClick={() => handlePDF(row)}
          >
            <i className="far fa-file-pdf"></i>
          </a>
          <a
            href="javascript:void(0);"
            data-toggle="modal"
            data-target="#assign-hospital"
            className="btn btn-view btn-xs mr-1"
            onClick={() => handleHospitalId(row)}
          >
            <i className="far fa-hospital"></i>
          </a>
          <a
            href="javascript:void(0);"
            className="btn btn-edit btn-xs mr-1"
            onClick={() => handleEdit(row.unique_id)}
          >
            <i className="fa fa-pencil"></i>
          </a>
          {decoded && decoded.user_role === "Super Admin" && (
            <a
              href="javascript:void(0);"
              className="btn btn-delete btn-xs"
              onClick={() => handleDelete(row.unique_id)}
            >
              <i className="fad fa-trash"></i>
            </a>
          )}
          <span onClick={() => handleEmail(row.patient_email)}>
            {row.patient_email && (
              <button
                type="button"
                data-target="#reply"
                data-toggle="modal"
                className="btn btn-delete btn-xs ml-1"
              >
                <i className="fad fa-envelope"></i>
              </button>
            )}
          </span>
        </div>
      ),
    },
    {
      name: "Email",
      cell: (row) => (
        <div onClick={() => handleEmail(row.patient_email)}>
          {/* {row.patient_email}<a onClick={() => handleEmail(row.patient_email)} type="button" data-target="#reply" data-toggle="modal" className="btn btn-delete btn-xs ml-1">
                        <i className="fad fa-envelope"></i>
                    </a> */}

          <a href="#reply" type="button" data-toggle="modal">
            {row.patient_email}
          </a>
          {/* {row.patient_email && <button type="button" data-target="#reply" data-toggle="modal" className="btn btn-delete btn-xs ml-1">
                        <i className="fad fa-envelope"></i>
                    </button>} */}
        </div>
      ),
      sortable: true,
      wrap: true,
    },
    {
      name: "Date & Time",
      selector: (row) => {
        const dateTime = new Date(row.fromDate);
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
      // sortable: true
    },
    {
      name: "Country",
      selector: (row) => row.patient_country,
      sortable: true,
      wrap: true,
    },
    {
      name: "Assigned To",
      selector: (row) => row.assign_to,
      sortable: true,
      wrap: true,
    },
  ];
  const columns1 = [
    {
      name: "PRN",
      selector: (row) => row.patient_id,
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
      name: "Mobile",
      selector: (row) => row.patient_mobile,
      sortable: true,
    },
    {
      name: "Email",
      selector: (row) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3 /* Limit to 3 lines */,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxHeight: "4.5em" /* Adjust based on font size */,
            lineHeight: "1.5em" /* Adjust to match line height */,
            whiteSpace: "normal" /* Allows multiline text */,
          }}
        >
          {row.patient_email}
        </div>
      ),
      sortable: true,
    },
    {
      name: "Assigned By",
      selector: (row) => {
        // Find the matching user in the 'assign' array
        const assignedUser = assign.find(
          (item) => item.user_email === row.assigned_person_email
        );
        return assignedUser ? assignedUser.user_name : "Not Assigned";
      },
      sortable: true,
      wrap: true,
    },
    {
      name: "Assigned To",
      selector: (row) => row.assign_to,
      sortable: true,
      wrap: true,
    },
    {
      name: "Date & Time",
      selector: (row) => {
        const dateTime = new Date(row.fromDate);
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
      // sortable: true
    },
    // Conditionally add "Action" column only if the user role is "Super Admin"
    ...(decoded && decoded.user_role === "Super Admin"
      ? [
          {
            name: "Action",
            cell: (row) => (
              <div className="action-column">
                <a
                  href="javascript:void(0);"
                  className="btn btn-delete btn-xs"
                  onClick={() => handleAssignedByMeDelete(row.unique_id)}
                >
                  <i className="fad fa-trash"></i>
                </a>
              </div>
            ),
          },
        ]
      : []),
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

  const customStyles1 = {
    control: (provided) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
      width: "156px",
      marginBottom: "5px",
      borderRadius: "0",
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
      // overflow: 'hidden !important',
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
        "&:nth-last-child(7)": {
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-last-child(5)": {
          // Targeting the fourth column from the end
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-last-child(6)": {
          // Targeting the fourth column from the end
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        "&:nth-last-child(4)": {
          // Targeting the fourth column from the end
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
        },
        borderRight: "1px solid #e0e0e0", // Right border color
        borderLeft: "1px solid #edeeee", // Left border color
      },
    },
    cells: {
      style: {
        "&:nth-last-child(7)": {
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-last-child(5)": {
          // Targeting the fourth column from the end
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-last-child(6)": {
          // Targeting the fourth column from the end
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        "&:nth-last-child(4)": {
          // Targeting the fourth column from the end
          width: "250px !important",
          maxWidth: "250px !important",
          minWidth: "250px !important",
          justifyContent: "left !important",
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

  const customStyles3 = {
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
        // Apply styles conditionally
        ...(decoded && decoded.user_role === "Super Admin"
          ? {
              "&:last-child": {
                width: "100px !important",
                maxWidth: "100px !important",
                minWidth: "100px !important",
                textAlign: "center !important",
                justifyContent: "center !important",
              },
            }
          : {}),
        "&:first-child": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        borderRight: "1px solid #e0e0e0", // Right border color
        borderLeft: "1px solid #edeeee", // Left border color
      },
    },
    cells: {
      style: {
        // Apply styles conditionally
        ...(decoded && decoded.user_role === "Super Admin"
          ? {
              "&:last-child": {
                width: "100px !important",
                maxWidth: "100px !important",
                minWidth: "100px !important",
                textAlign: "center !important",
                justifyContent: "center !important",
              },
            }
          : {}),
        "&:first-child": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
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

  useEffect(() => {
    if (data) {
      const result = data.filter(
        (ele) =>
          ele.patient_id.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_name.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_status.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_department.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_mobile.toLowerCase().includes(search.toLowerCase()) ||
          ele.assign_to.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_email.toLowerCase().includes(search.toLowerCase()) ||
          ele.patient_country.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredData(result);
    }
    if (assignedByMe) {
      const result1 = assignedByMe
        .filter(
          (ele) =>
            ele.patient_id.toLowerCase().includes(search1.toLowerCase()) ||
            ele.patient_name.toLowerCase().includes(search1.toLowerCase()) ||
            ele.patient_mobile.toLowerCase().includes(search1.toLowerCase()) ||
            ele.assign_to.toLowerCase().includes(search1.toLowerCase()) ||
            ele.patient_email.toLowerCase().includes(search1.toLowerCase())
        )
        .reverse();
      setFilteredData1(result1);
    }
  }, [search, search1, assignedByMe, data]);

  const handleMultiselectSelect = (selectedList, selectedItem) => {
    // Update the selected hospitals array
    setSelHosp(selectedList.map((item) => item.hospital_name));
  };

  const postData = async (url, obj) => {
    try {
      const response = await http.post(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        // Close the modal after a successful submission**************************
        setHospId({});
        setSelHosp([]);
        navigate("/response_patients");
        $("#assign-hospital").modal("hide");
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({
          visible: true,
          message: ex.response.data.message,
          type: "error",
        });
      } else {
        // Handle any unexpected errors
        // swal("Error", "An error occurred while deleting the data", "error");
        setAlert({
          visible: true,
          message: "An error occurred while deleting the data",
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // const handleSentToHospitalsSelect = async (e) => {
  //     e.preventDefault();
  //     const selectedCompany = company[0];
  //     const hospIds = {
  //         patient_id: hospId.patient_id,
  //         doctor_date: hospId.doctor_date || null,
  //         patient_name: hospId.patient_name || null,
  //         patient_dob: hospId.patient_dob || null,
  //         patient_age: hospId.patient_age || null,
  //         patient_month: hospId.patient_month || null,
  //         patient_gender: hospId.patient_gender || null,
  //         patient_height: hospId.patient_height || null,
  //         patient_weight: hospId.patient_weight || null,
  //         patient_country: hospId.patient_country || null,
  //         patient_department: hospId.patient_department || null,
  //         createdAt: hospId.createdAt || null, // assuming the current date and time is required
  //         patient_upload_photo: hospId.patient_upload_photo || [],
  //         assistant_comment: hospId.assistant_comment || [],

  //         // Company details
  //         company_contact: selectedCompany?.company_contact || null,
  //         company_whatsapp: selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
  //         company_whatsapps: selectedCompany?.company_whatsapp || null,
  //         company_address: selectedCompany?.company_address || null,
  //         company_website: selectedCompany?.company_website || null,
  //         company_email: selectedCompany?.company_email?.[0]?.email || null,
  //         company_name: selectedCompany?.company_name || null
  //     };

  //     let hospID = {
  //         hospId, selHosp
  //     }
  //     // Generate the PDF content

  //     if (selHosp.length > 0) {
  //         setLoading(true);
  //         const content = GeneratePDF(hospIds);
  //         console.log("content", content)

  //         const response = await http.post('/save_pdf', {
  //             moduleName: 'Report',
  //             htmlContent: content,
  //             patientId: hospId.patient_id,
  //             patientName: hospId.patient_name,
  //             patientDepartment: hospId.patient_department,
  //             patientCountry: hospId.patient_country,
  //             hospitalName: "Report"
  //         });
  //         postData("/sentToHospitals", hospID)
  //         setHospId({});
  //         setSelHosp([]);
  //     } else {
  //         swal("Oops", "Please Select Hospital", "error");
  //     }
  // }

  const handleSentToHospitalsSelect = async (e) => {
    e.preventDefault();
    const selectedCompany = company[0];
    const hospIds = {
      patient_id: hospId.patient_id,
      unique_id: hospId.unique_id,
      doctor_date: hospId.doctor_date || null,
      patient_name: hospId.patient_name || null,
      videoLink: hospId.videoLink || null,
      patient_dob: hospId.patient_dob || null,
      patient_age: hospId.patient_age || null,
      patient_month: hospId.patient_month || null,
      patient_gender: hospId.patient_gender || null,
      patient_height: hospId.patient_height || null,
      patient_weight: hospId.patient_weight || null,
      patient_country: hospId.patient_country || null,
      patient_department: hospId.patient_department || null,
      createdAt: hospId.createdAt || null,
      patient_upload_photo: hospId.patient_upload_photo || [],
      assistant_comment: hospId.assistant_comment || [],
      company_contact: selectedCompany?.company_contact || null,
      company_whatsapp:
        selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
      company_whatsapps: selectedCompany?.company_whatsapp || null,
      company_address: selectedCompany?.company_address || null,
      company_website: selectedCompany?.company_website || null,
      company_email: selectedCompany?.company_email?.[0]?.email || null,
      company_name: selectedCompany?.company_name || null,
    };

    if (selHosp.length > 0) {
      setLoading(true);

      // Generate PDF from HTML content
      const pdfContent = await GeneratePDF(hospIds); // Ensure this returns valid HTML string
      const pdfOptions = {
        margin: [0, 0, 0, 0], // setting margins in pixels
        filename: `${hospId.patient_id}-report.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "px", format: [1250, 842], orientation: "portrait" },
      };

      const pdfBlob = await html2pdf()
        .set(pdfOptions)
        .from(pdfContent)
        .outputPdf("blob");

      // Send the PDF blob to the backend
      const formData = new FormData();
      formData.append("moduleName", "Report");
      formData.append("patientId", hospId.patient_id);
      formData.append("patientName", hospId.patient_name);
      formData.append("patientDepartment", hospId.patient_department);
      formData.append("patientCountry", hospId.patient_country);
      formData.append("hospitalName", JSON.stringify(selHosp)); // Convert the array to a JSON string
      formData.append("pdf", pdfBlob, `${hospId.patient_id}-report.pdf`);

      await http.post("/save_pdf", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const hospitalNames = {
        hospitalName: selHosp,
      };
      postData("/sentToHospitals", { hospId, selHosp, hospitalNames });
    } else {
      // swal("Oops", "Please Select Hospital", "error");
      setAlert({
        visible: true,
        message: "Please Select Hospital",
        type: "warning",
      });
    }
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
      <div className="container-fluid">
        {/* Row 1 */}
        <div className="row">
          <div className="col-12">
            <div className="d-inline">
              <div className="row">
                <div className="col-6">
                  <h2 className="p-2">Assigned Patients</h2>
                </div>
                <div className="col-6">
                  <Link to="/form_patient">
                    <button
                      className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state"
                      data-toggle="collapse"
                      data-target="#add-patient"
                    >
                      <i className="fal fa-plus"></i> Add Patient
                    </button>
                  </Link>
                </div>
              </div>
            </div>
            <img
              src="src/assets/al-images/line.svg"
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
              <ul className="nav nav-tabs card-header-tabs ml-0" role="tablist">
                <li className="nav-item">
                  <a
                    className={`nav-link ${
                      activeTab === "all" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("all")}
                    style={{ cursor: "pointer" }}
                  >
                    My Patients
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className={`nav-link ${
                      activeTab === "assigned" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("assigned")}
                    style={{ cursor: "pointer" }}
                  >
                    {decoded &&
                    ["Super Admin", "Admin"].includes(decoded.user_role)
                      ? "Assigned By You & Others"
                      : "Assigned By You"}
                  </a>
                </li>
              </ul>
              <div className="tab-content">
                {/* assigned -patients datatable */}
                <div
                  className={`tab-pane ${
                    activeTab === "all" ? "show active" : ""
                  }`}
                  id="first"
                  role="tabpanel"
                >
                  <div className="card-body">
                    <DataTable
                      columns={columns}
                      data={filteredData}
                      // pagination
                      fixedHeader
                      // fixedHeaderScrollHeight='450px'
                      // selectableRows
                      pagination
                      paginationPerPage={200} // Set default number of rows per page to 200
                      paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                      selectableRowsHighlight
                      highlightOnHover
                      subHeader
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

                <div
                  className={`tab-pane ${
                    activeTab === "assigned" ? "show active" : ""
                  }`}
                  id="second"
                  role="tabpanel"
                >
                  <div className="card-body">
                    <DataTable
                      columns={columns1}
                      data={filteredData1}
                      // pagination
                      fixedHeader
                      // fixedHeaderScrollHeight='450px'
                      // selectableRows
                      pagination
                      paginationPerPage={200} // Set default number of rows per page to 200
                      paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                      selectableRowsHighlight
                      highlightOnHover
                      subHeader
                      subHeaderComponent={
                        <input
                          type="text"
                          className="form-control w-25"
                          placeholder="Search..."
                          value={search1}
                          onChange={(e) => setSearch1(e.target.value)}
                        />
                      }
                      customStyles={customStyles3}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Row 2 Ends */}
      </div>

      {/* <!-- Modal -->
            {/* Assign Hospital Modal */}
      <div className="modal" id="assign-hospital" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content text-center">
            <div className="modal-body">
              <div className="form-row">
                <div className="col-12 form-group">
                  <label className="font-weight-semibold">Hospitals</label>
                  <Multiselect
                    options={hospital} // Options to display in the dropdown
                    onSelect={handleMultiselectSelect} // Function will trigger on select event
                    onRemove={handleMultiselectSelect} // Function will trigger on remove event
                    displayValue="hospital_name" // Property name to display in the dropdown options
                    className="searchWrapper"
                    singleSelect={true} // ✅ This will allow only one hospital selection
                  />
                </div>
                <div className="col-12 form-group">
                  {alert.visible && (
                    <div
                      className={`alert alert-${
                        alert.type === "success" ? "success" : "danger"
                      } alert-dismissible fade show text-left`}
                      role="alert"
                    >
                      <strong className="mr-1">
                        {alert.type === "success" ? (
                          <>
                            <i className="fas fa-check-circle"></i> Success!
                          </>
                        ) : (
                          <>
                            <i className="fas fa-exclamation-circle"></i> Error!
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

              {loading ? (
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ height: "38px" }}
                >
                  <div className="spinner-border text-primary" role="status">
                    <span className="sr-only">Loading...</span>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    className="btn btn-primary mr-2"
                    onClick={handleSentToHospitalsSelect}
                  >
                    Send To Hospital
                  </button>
                  <button
                    className="btn btn-outline-primary"
                    data-dismiss="modal"
                    type="button"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Starts*/}
      <div className="modal" id="reply" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-body card">
              <form encType="multipart/form-data">
                <div className="form-row">
                  <div className="col-10">
                    <h4 className="d-inline-block mb-3">Email</h4>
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
                <form>
                  {/* Test mail form */}
                  <div className="form-row">
                    <div className="form-group col-lg-2 col-2">
                      <label className="pt-2">Email</label>
                    </div>
                    <div className="form-group col-lg-10 col-10">
                      <input
                        type="email"
                        className="form-control"
                        id="test_mail_email"
                        placeholder="Enter E-mail"
                        name="test_mail_email"
                        onChange={handleChange}
                        readOnly
                        value={formData.test_mail_email} // Add value attribute
                      />
                      {errors.test_mail_email && (
                        <div className="text-danger">
                          {errors.test_mail_email}
                        </div>
                      )}
                    </div>
                    <div className="form-group col-lg-2 col-2">
                      <label className="pt-2">Subject</label>
                    </div>
                    <div className="form-group col-lg-10 col-10">
                      <input
                        type="text"
                        className="form-control"
                        id="subject"
                        placeholder="Enter Subject"
                        name="mailtemplate_subject"
                        value={formData.mailtemplate_subject}
                        onChange={handleChange}
                      />
                      {errors.mailtemplate_subject && (
                        <div className="text-danger">
                          {errors.mailtemplate_subject}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="col-12 form-group">
                      <div {...getRootProps({ className: "dropzone" })}>
                        <input {...getInputProps()} />
                        <p>
                          <i className="far fa-upload mr-1"></i> Upload
                          Attachements
                        </p>
                        <div className="row p-3">{thumbs}</div>
                      </div>
                    </div>
                  </div>
                  <JoditEditor
                    value={formData.mailtemplate_paragraph} // Use formData state for paragraph content
                    config={config}
                    tabIndex={1} // tabIndex of textarea
                    onBlur={(newContent) =>
                      setFormData({
                        ...formData,
                        mailtemplate_paragraph: newContent,
                      })
                    } // Update state on blur
                    onChange={(content) => {
                      setFormData({
                        ...formData,
                        mailtemplate_paragraph: content,
                      });
                      setErrors((prevErrors) => ({
                        ...prevErrors,
                        mailtemplate_paragraph: "", // Clear error on change
                      }));
                    }}
                  />
                  {errors.mailtemplate_paragraph && (
                    <div className="text-danger">
                      {errors.mailtemplate_paragraph}
                    </div>
                  )}

                  <div className="form-row float-right">
                    <div className="form-group col-12 mt-4">
                      <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                      >
                        {loading ? (
                          <span className="spinner-border spinner-border-sm"></span>
                        ) : (
                          "Send Email"
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </form>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Ends*/}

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
                    {generalError && (
                      <small className="text-danger">{generalError}</small>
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
                  </div>
                  <div className="col-12 mt-3">
                    {alert.visible && (
                      <div
                        className={`alert alert-${
                          alert.type === "success" ? "success" : "danger"
                        } alert-dismissible fade show`}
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
                  <div className="col-12 mt-2">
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
};
export default PatientTable;
