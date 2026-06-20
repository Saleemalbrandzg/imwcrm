import React, { useEffect, useState, useCallback, useMemo } from "react";
import DataTable from "react-data-table-component";
import http from "../services/httpService";
import { respActions } from "../../src/store/hospitalResponseSlice";
import { useDispatch, useSelector } from "react-redux";
import { useDropzone } from "react-dropzone";
import { useLocation } from "react-router-dom";
import GeneratePDF from "./generatePDF";
import html2pdf from "html2pdf.js";
import pdfIcon from "../assets/pdfImg/pdfIcon.png";
import imgIcon from "/src/assets/pdfImg/imgIcon.png";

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

const ResponseTable = ({ decoded }) => {
  const location = useLocation();
  const { id } = location.state || {}; // Extract the ID from state
  const dispatch = useDispatch();
  const data = useSelector((store) => store.hospital_response);
  const [filteredData, setFilteredData] = useState(data);
  const [search, setSearch] = useState("");
  const [email_id_reply, setEmailReply] = useState("");
  const [hospitals_name, setHospitalName] = useState("");
  const [isUpdate, setUpdate] = useState(false);
  const [email, setEmail] = useState([]);
  const [email_unique_id, setEmailID] = useState([]);
  const [ids, setID] = useState("");

  const [hospMatch, setHospMatch] = useState("");
  const [patient_health_comment, setPatientHealthComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [hosp, setHosp] = useState([]);
  const [email_reply, setEmailReplyData] = useState([]);
  const [mobileNum, setMobile] = useState("");
  const [loadingRow, setLoadingRow] = useState(null);
  const [rows, setRows] = useState(null);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  // 27/03/2025
  const [hospitalsArray, setHospitals] = useState([]);
  const [allEmails, setAllEmails] = useState([]);
  const [company, setCompany] = useState([]);

  const handleResponse = (id, hospitalFilter, mobileNumber, row) => {
    if (hospitalFilter.length > 0) {
      const matchedHospital = hospitalsArray.find(
        (hospital) => hospital.hospital_name === hospitalFilter[0].hospital_name
      );

      // Extract emails if hospital is found
      const emails = matchedHospital ? matchedHospital.hospital_email : [];

      const fndData = {
        ...row,
        hospital_name: hospitalFilter[0].hospital_name,
      };

      setHospMatch(id);
      setHosp(hospitalFilter);
      setMobile(mobileNumber);
      setRows(fndData);
      setAllEmails(emails); // Store the matched hospital's emails in allEmails
    }
  };
  // pdf handling starts*********************
  const isPdf = (type) => {
    return type === "application/pdf";
  };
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

  // //Email Reply Post send ends:********************************
  const handleReply = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUpdate(true);

    const selectedCompany = company[0] || {};
    const getValue = (path, fallback = null) =>
      path?.[0]?.[Object.keys(path[0])[0]] || fallback;

    const hospIds = {
      ...rows,
      patient_upload_photo, // assuming this is the latest uploaded one
      fromHandleReply: true, // <- custom flag to indicate the data came from handleReply
      company_contact: selectedCompany.company_contact || null,
      company_whatsapp: getValue(selectedCompany.company_whatsapp),
      company_whatsapps: selectedCompany.company_whatsapp || null,
      company_address: selectedCompany.company_address || null,
      company_website: selectedCompany.company_website || null,
      company_email: getValue(selectedCompany.company_email),
      company_name: selectedCompany.company_name || null,
    };

    try {
      // Generate PDF from HTML content
      const pdfContent = await GeneratePDF(hospIds);
      const pdfBlob = await html2pdf()
        .set({
          margin: [0, 0, 0, 0],
          filename: `${rows.patient_id}-report.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "px", format: [1250, 842], orientation: "portrait" },
        })
        .from(pdfContent)
        .outputPdf("blob");

      // Upload PDF to server
      const pdfFormData = new FormData();
      [
        ["moduleName", "Report"],
        ["patientId", rows.patient_id],
        ["patientName", rows.patient_name],
        ["patientDepartment", rows.patient_department],
        ["patientCountry", rows.patient_country],
        ["hospitalName", rows.hospital_name],
      ].forEach(([key, value]) => pdfFormData.append(key, value));
      pdfFormData.append("pdf", pdfBlob, `${rows.patient_id}-report.pdf`);

      await http.post("/save_pdf", pdfFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Generate unique ID
      const id = `IMW-${String(Math.floor(Math.random() * 100000)).padStart(
        5,
        "0"
      )}`;

      // Prepare email form data
      const formDataToSend = new FormData();
      patient_upload_photo.forEach((file) =>
        formDataToSend.append("patient_upload_photo", file)
      );

      [
        ["patient_health_comment", patient_health_comment],
        ["email_id_reply", email_id_reply],
        ["ids", ids],
        ["email_unique_id", email_unique_id],
        ["hospitals_name", hospitals_name],
        ["email_id", id],
        ["response", "report"],
        ["allEmails", JSON.stringify(allEmails)],
      ].forEach(([key, value]) => formDataToSend.append(key, value));

      // Flatten and append rows data (recursive approach)
      const appendNestedData = (formData, data, parentKey = "") => {
        Object.entries(data).forEach(([key, value]) => {
          const fullKey = parentKey ? `${parentKey}[${key}]` : key;
          if (Array.isArray(value)) {
            value.forEach((item, index) => {
              appendNestedData(formData, item, `${fullKey}[${index}]`);
            });
          } else if (typeof value === "object" && value !== null) {
            appendNestedData(formData, value, fullKey);
          } else {
            formData.append(fullKey, value);
          }
        });
      };

      appendNestedData(formDataToSend, rows);

      // Send email reply
      const response = await http.post("/emailReply", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "success",
        });
        setPatientHealthComment("");
        setFiles([]);
        setID("");
      } else {
        setAlert({
          visible: true,
          message: response.data.message,
          type: "warning",
        });
      }
    } catch (error) {
      setAlert({ visible: true, message: "An error occurred", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const postDelete = async (url, obj) => {
    try {
      const response = await http.deleteApi(url, obj);
      if (response.status === 200) {
        dispatch(respActions.deleteResponse(obj.id));
        // swal("Success!", response.data.message, "success");
      } else if (response.status === 400) {
        swal("Oops", response.data.message, "error");
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        swal("Oops", ex.response.data.message, "error");
      } else {
        // Handle any unexpected errors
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
      postDelete(`/hospitalResponse/${id}`, { id });
    }
  };

  const fetchData = useCallback(async () => {
    try {
      const [userResponse, patientResponse, companyResp] = await Promise.all([
        http.get("/userData"),
        http.get("/hospitalResponse"),
        http.get("/company"),
      ]);

      const userData = userResponse.data;
      const patientData = patientResponse.data;
      setCompany(companyResp.data);

      let finalFilteredList = [];

      if (id) {
        // If ID is present, find the patient with matching unique_id
        const patient = patientData.find((patient) => patient.unique_id === id);
        if (patient) {
          finalFilteredList = [patient]; // Put it inside an array to stay consistent
        }
      } else {
        // Otherwise apply your role-based filtering
        const filteredPatientList = patientData.filter(
          (patient) => patient.assign_to !== ""
        );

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
      }

      dispatch(respActions.allResponse(finalFilteredList));
    } catch (error) {
      console.error("Error fetching user or patient data:", error);
    }
  }, [id, decoded, dispatch]);

  const fetchedData1 = useCallback(async () => {
    try {
      const [emailResponse, emailReplyResponse, hospitalResponse] =
        await Promise.all([
          http.get("/email"),
          http.get("/email_reply"),
          http.get("/hospital"),
        ]);

      setEmail(emailResponse.data);
      setEmailReplyData(emailReplyResponse.data);

      // Step 1: Remove hospitals with empty or invalid email addresses
      const validHospitals = hospitalResponse.data.filter(
        (hospital) =>
          Array.isArray(hospital.hospital_email) &&
          hospital.hospital_email.some((email) => email.email.trim() !== "")
      );

      // Step 2: Filter hospitals that contain at least one "Report" OR one "Invitation" email
      const filteredHospitals = validHospitals
        .filter((hospital) =>
          hospital.hospital_email.some((email) => email.email_type === "Report")
        )
        .map((hospital) => ({
          ...hospital,
          hospital_email: hospital.hospital_email.filter(
            (email) =>
              email.email_type === "Report" && email.email.trim() !== "" // Ensure email is not empty
          ),
        }));

      setHospitals(filteredHospitals);
    } catch (error) {
      console.error("Error fetching email data:", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
    fetchedData1();
    setUpdate(false);
  }, [fetchData, fetchedData1]);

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
        swal("Error", "An error occurred", "error");
      }
    } finally {
      // After operation, reset loadingRow to null
      setLoadingRow(null);
    }
  };

  const handleResendEmail = (missingHospitals, row) => {
    setLoadingRow(row.unique_id);

    // Push the names of hospitals that are missing the showIcon into multiArray
    const selHosp = [...missingHospitals]; // Assuming multiArray is defined somewhere in your component
    const hospId = { ...row, resend: "true" };

    let hospID = {
      hospId,
      selHosp,
      hospitalNames: { hospitalName: selHosp },
    };

    // Further logic for sending emails or processing the array
    if (selHosp.length > 0) {
      postData("/sentToHospitals", hospID);
    } else {
      swal("Oops", "Please Select Hospital", "error");
    }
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
      selector: (row) => row.patient_mobile,
      sortable: true,
      wrap: true,
    },
    {
      name: "Sent To Hospitals",
      selector: (row) => (
        <>
          {row.sent_to_hospitals.map((ele0, index) => (
            <div key={index}>{ele0}</div>
          ))}
        </>
      ),
      sortable: true,
    },
    {
      name: "Sent Date & Time",
      selector: (row) => {
        const dateTime = new Date(row.sent_date);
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
    },
    // {
    //     name: "Received From Hospitals",
    //     selector: row => {
    //         // Track if all hospitals have showIcon
    //         let allShowIcons = true;

    //         // Return the formatted JSX with ellipsis styling and conditional display of icons
    //         return (
    //             <div
    //                 style={{
    //                     display: '-webkit-box',
    //                     WebkitLineClamp: 3, /* Limit to 5 lines */
    //                     WebkitBoxOrient: 'vertical',
    //                     overflow: 'hidden',
    //                     textOverflow: 'ellipsis',
    //                     maxHeight: '4.5em', /* Adjust based on font size */
    //                     lineHeight: '1.5em', /* Adjust to match line height */
    //                     whiteSpace: 'normal' /* Allows multiline text */
    //                 }}
    //             >
    //                 {row.sent_to_hospitals.map((ele0, index) => {
    //                     const hospitalFilter = email.filter(hospital => hospital.hospital_name === ele0);
    //                     const regex = /PRN-\w+/;

    //                     // Check if showIcon should be displayed for the current hospital
    //                     const showIcon = hospitalFilter.some(emailObj =>
    //                         emailObj.email_response.some(response => {
    //                             const subject = response.subject;
    //                             const match = subject.match(regex);
    //                             if (match) {
    //                                 const prnCode = match[0];
    //                                 return prnCode === row.patient_id;
    //                             }
    //                             return false;
    //                         })
    //                     );

    //                     // Update `allShowIcons` if showIcon is false for any hospital
    //                     if (!showIcon) {
    //                         allShowIcons = false;
    //                     }

    //                     return (
    //                         <div key={index}>
    //                             {showIcon && (
    //                                 <a
    //                                     data-toggle="collapse"
    //                                     data-target="#resp"
    //                                     onClick={() => handleResponse(row.patient_id, hospitalFilter, row.patient_mobile, row)}
    //                                     style={{ cursor: 'pointer' }}
    //                                 >
    //                                     <i className="fal fa-external-link-square mr-1"></i>
    //                                 </a>
    //                             )}
    //                             {ele0}
    //                         </div>
    //                     );
    //                 })}
    //             </div>
    //         );
    //     },
    //     sortable: true
    // },
    {
      name: "Received From Hospitals",
      selector: (row) => {
        let allShowIcons = true;
        return (
          <div
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxHeight: "4.5em",
              lineHeight: "1.5em",
              whiteSpace: "normal",
            }}
          >
            {row.sent_to_hospitals.map((ele0, index) => {
              // ✅ Filter only those emails where hospital_name matches
              const hospitalFilter = email.filter(
                (hospital) => hospital.hospital_name === ele0
              );

              const showIcon = hospitalFilter.some((emailObj) =>
                emailObj.email_response.some((response) => {
                  const subject = response.subject;

                  // ✅ Hospital name match inside response also
                  const hasHospitalMatch = response.hospital_name === ele0;

                  // ✅ Extract PRN code
                  const prnMatch = subject.match(/PRN-\w+/);

                  // ✅ Department check using "includes" instead of split
                  const departmentMatch = subject
                    .toLowerCase()
                    .includes(row.patient_department.toLowerCase());

                  if (prnMatch && departmentMatch && hasHospitalMatch) {
                    const prnCode = prnMatch[0]; // e.g. PRN-W3E3S3
                    return prnCode === row.patient_id && departmentMatch;
                  }
                  return false;
                })
              );

              if (!showIcon) {
                allShowIcons = false;
              }

              return (
                <div key={index}>
                  {showIcon && (
                    <a
                      data-toggle="collapse"
                      data-target="#resp"
                      onClick={() =>
                        handleResponse(
                          row.patient_id,
                          hospitalFilter,
                          row.patient_mobile,
                          row
                        )
                      }
                      style={{ cursor: "pointer" }}
                    >
                      <i className="fal fa-external-link-square mr-1"></i>
                    </a>
                  )}
                  {ele0}
                </div>
              );
            })}
          </div>
        );
      },
      sortable: true,
      wrap: true,
    },
    // {
    //     name: "Action",
    //     cell: (row) => {
    //         const hospitalFilter = row.sent_to_hospitals.map(ele0 => email.filter(hospital => hospital.hospital_name === ele0));

    //         // Determine if any hospital is missing the showIcon
    //         const allShowIcons = hospitalFilter.every(filter => {
    //             const regex = /PRN-\w+/;
    //             return filter.some(emailObj =>
    //                 emailObj.email_response.some(response => {
    //                     const subject = response.subject;
    //                     const match = subject.match(regex);
    //                     if (match) {
    //                         const prnCode = match[0]; // Extracted PRN code
    //                         return prnCode === row.patient_id; // Check if prnCode matches row.patient_id
    //                     }
    //                     return false; // No PRN code or does not match row.patient_id
    //                 })
    //             );
    //         });

    //         // Create an array to hold hospital names that are missing the showIcon
    //         const missingIcons = row.sent_to_hospitals.filter((ele0, index) => {
    //             const hospitalFilter = email.filter(hospital => hospital.hospital_name === ele0);
    //             const regex = /PRN-\w+/;

    //             return !hospitalFilter.some(emailObj =>
    //                 emailObj.email_response.some(response => {
    //                     const subject = response.subject;
    //                     const match = subject.match(regex);
    //                     if (match) {
    //                         const prnCode = match[0]; // Extracted PRN code
    //                         return prnCode === row.patient_id; // Check if prnCode matches row.patient_id
    //                     }
    //                     return false; // No PRN code or does not match row.patient_id
    //                 })
    //             );
    //         });

    //         return (
    //             <>
    //                 {/* Show Resend button in the Action column if any hospital is missing showIcon */}
    //                 {!allShowIcons && (
    //                     <a className="btn btn-view btn-xs mr-1" onClick={() => handleResendEmail(missingIcons, row)}>
    //                         {loadingRow === row.unique_id ? (
    //                             <span className="spinner-border spinner-border-sm"></span>
    //                         ) : (
    //                             <i className="fas fa-undo"></i>
    //                         )}
    //                     </a>
    //                 )}
    //                 {decoded && ["Super Admin"].includes(decoded.user_role) && (
    //                     <a className="btn btn-delete btn-xs" onClick={() => handleDelete(row.unique_id)}>
    //                         <i className="fad fa-trash"></i>
    //                     </a>
    //                 )}
    //             </>
    //         );
    //     },
    // },
    {
      name: "Action",
      cell: (row) => {
        const hospitalFilter = row.sent_to_hospitals.map((ele0) =>
          email.filter((hospital) => hospital.hospital_name === ele0)
        );

        // ✅ Check if all hospitals have PRN + Department + Hospital match
        const allShowIcons = hospitalFilter.every((filter) => {
          const regex = /PRN-\w+/;
          return filter.some((emailObj) =>
            emailObj.email_response.some((response) => {
              const subject = response.subject;
              const match = subject.match(regex);

              // ✅ Hospital name match inside response also
              const hasHospitalMatch =
                response.hospital_name === emailObj.hospital_name;

              // ✅ Department match with includes (case-insensitive)
              const departmentMatch = subject
                .toLowerCase()
                .includes(row.patient_department.toLowerCase());

              if (match && hasHospitalMatch && departmentMatch) {
                const prnCode = match[0];
                return prnCode === row.patient_id;
              }
              return false;
            })
          );
        });

        // ✅ Find hospitals missing showIcon
        const missingIcons = row.sent_to_hospitals.filter((ele0) => {
          const hospitalFilter = email.filter(
            (hospital) => hospital.hospital_name === ele0
          );
          const regex = /PRN-\w+/;

          return !hospitalFilter.some((emailObj) =>
            emailObj.email_response.some((response) => {
              const subject = response.subject;
              const match = subject.match(regex);

              // ✅ Also check response.hospital_name
              const hasHospitalMatch =
                response.hospital_name === emailObj.hospital_name;

              // ✅ Department match with includes (case-insensitive)
              const departmentMatch = subject
                .toLowerCase()
                .includes(row.patient_department.toLowerCase());

              if (match && hasHospitalMatch && departmentMatch) {
                const prnCode = match[0];
                return prnCode === row.patient_id;
              }
              return false;
            })
          );
        });

        return (
          <>
            {/* Show Resend button if any hospital is missing */}
            {!allShowIcons && (
              <a
                className="btn btn-view btn-xs mr-1"
                onClick={() => handleResendEmail(missingIcons, row)}
              >
                {loadingRow === row.unique_id ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  <i className="fas fa-undo"></i>
                )}
              </a>
            )}

            {/* Delete button only for Super Admin */}
            {decoded && ["Super Admin"].includes(decoded.user_role) && (
              <a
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

  // Check if there's an Action column
  const hasActionColumn = columns.some((column) => column.name === "Action");

  // Define conditional styles for last child based on presence of Action column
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
        "&:last-child": hasActionColumn
          ? {
              width: "100px !important",
              maxWidth: "100px !important",
              minWidth: "100px !important",
              textAlign: "right !important",
              justifyContent: "flex-end !important",
            }
          : {},
        borderRight: "1px solid #e0e0e0",
        borderLeft: "1px solid #edeeee",
      },
    },
    cells: {
      style: {
        "&:last-child": hasActionColumn
          ? {
              width: "100px !important",
              maxWidth: "100px !important",
              minWidth: "100px !important",
              textAlign: "right !important",
              justifyContent: "flex-end !important",
            }
          : {},
        borderRight: "1px solid #e0e0e0",
        borderLeft: "1px solid #edeeee",
      },
    },
    rows: {
      style: {
        "&:nth-of-type(odd)": {
          backgroundColor: "#e8faf5",
        },
        "&:nth-of-type(even)": {
          backgroundColor: "#006a693d",
        },
      },
    },
  };

  useEffect(() => {
    if (data) {
      const searchTerm = search.toLowerCase();

      const result = data
        .filter((ele) => {
          // Basic fields check (null-safe)
          const matchesBasic =
            ele.patient_id?.toLowerCase().includes(searchTerm) ||
            ele.patient_name?.toLowerCase().includes(searchTerm) ||
            ele.patient_department?.toLowerCase().includes(searchTerm) ||
            ele.patient_mobile?.toLowerCase().includes(searchTerm) ||
            ele.sent_date?.toLowerCase().includes(searchTerm);

          // Hospitals sent check (array of strings)
          const matchesSentHospitals = Array.isArray(ele.sent_to_hospitals)
            ? ele.sent_to_hospitals.some((hospital) =>
                hospital?.toLowerCase().includes(searchTerm)
              )
            : false;

          // Email hospital + responses check
          const matchesEmail =
            Array.isArray(email) &&
            email.some((hospital) => {
              const nameMatch = hospital.hospital_name
                ?.toLowerCase()
                .includes(searchTerm);

              const responseMatch = Array.isArray(hospital.email_response)
                ? hospital.email_response.some((response) => {
                    // handle different data types safely
                    const text =
                      typeof response === "string"
                        ? response
                        : typeof response === "object" && response !== null
                        ? JSON.stringify(response)
                        : "";
                    return text.toLowerCase().includes(searchTerm);
                  })
                : false;

              return nameMatch || responseMatch;
            });

          return matchesBasic || matchesSentHospitals || matchesEmail;
        })
        .reverse();

      setFilteredData(result);
    }
  }, [search, data, email]);

  return (
    <>
      <div className="container-fluid">
        {/* Row 1 */}
        <div className="row">
          <div className="col-12">
            <div className="d-inline">
              <div className="row">
                <div className="col-3">
                  <h2 className="p-2">Responses</h2>
                </div>
                <div className="col-9">
                  <span>&nbsp;</span>
                </div>
              </div>
            </div>
            <img
              src="/src/assets/al-images/line.svg"
              width="100%"
              height="3px"
              className="separator mb-3"
              alt="Separator"
            />
          </div>
        </div>
        {/* Row 1 Ends */}
        {/* Row 2 */}
        <div className="row">
          <div className="col-12">
            <div className="card mb-4">
              <div className="card-body">
                <DataTable
                  columns={columns}
                  data={filteredData}
                  pagination
                  paginationPerPage={200} // Set default number of rows per page to 200
                  paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                  fixedHeader
                  // selectableRows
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
          </div>
        </div>
        {/* Row 2 Ends */}
        {/* Row 3 Collapse */}
        <div className="collapse" id="resp">
          <div className="row">
            {hosp.length > 0 &&
              hosp.map((ele, idx) => {
                // Filter email responses to include only those with PRN code matching patient_id
                const filteredResponses = ele.email_response.filter(
                  (response) => {
                    const subject = response.subject;
                    const hospitalName = response.hospital_name; // email_response ke andar ka hospital_name

                    // ✅ Regex: capture PRN + code
                    const prnMatch = subject.match(/PRN-\w+/);

                    // ✅ Department direct substring match (case-insensitive)
                    const deptMatch = subject
                      .toLowerCase()
                      .includes(rows.patient_department.toLowerCase());

                    if (prnMatch && deptMatch && hospitalName) {
                      const prnCode = prnMatch[0]; // e.g. PRN-E3D3G2

                      return (
                        prnCode === hospMatch && // PRN code match
                        deptMatch && // Department substring match
                        hospitalName === rows.hospital_name // hospital_name match
                      );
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
                    const formattedTime = `${dateTime.getHours()}:${
                      dateTime.getMinutes() < 10 ? "0" : ""
                    }${dateTime.getMinutes()} ${
                      dateTime.getHours() >= 12 ? "PM" : "AM"
                    }`;
                    const email = extractEmail(response.from);

                    return (
                      <React.Fragment key={`${idx}-${respIdx}`}>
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
                                      setHospitalName(ele.hospital_name);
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
                                      setHospitalName(ele.hospital_name);
                                      setEmailID(ele.email_id);
                                      setID(response.id);
                                    }}
                                    data-target="#reply"
                                    data-toggle="modal"
                                    className="btn btn-default emailReply float-right"
                                    style={{
                                      boxShadow:
                                        "0px 2px 8px 1px rgb(0 0 0 / 15%) !important",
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

                        <div className="col-12 col-md-12 col-xl-12">
                          <div className="card mb-4">
                            <div className="card-body">
                              <h5 className="card-title">Attachments</h5>
                              <div className="row social-image-row gallery">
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
              })}
          </div>
        </div>

        {/* Row 3 Collapse Ends */}
      </div>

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
                      Health Condition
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
                      Reports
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
                  <div className="form-row float-right">
                    <div className="col-sm-12">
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
                      {loading ? (
                        ""
                      ) : (
                        <button
                          className="btn btn-outline-danger"
                          data-dismiss="modal"
                        >
                          Close
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
      {/* Reply Modal Ends*/}
    </>
  );
};

export default ResponseTable;
