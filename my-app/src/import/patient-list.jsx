import React, { useEffect, useState, useCallback, useMemo } from "react";
import http from "../services/httpService";
import { Link, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import Select from "react-select";
import { patientAllListActions } from "../../src/store/patientAllListSlice";
import { useDispatch, useSelector } from "react-redux";
import EditPatient from "./editPatient";
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

function PatientList({ decoded }) {
  const [search, setSearch] = useState("");
  const dispatch = useDispatch();
  const patients = useSelector((store) => store.patient_alllist);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedAssignTo, setSelectedAssignTo] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // State to track active tab
  const [assign, setAssign] = useState([]);
  const asst = useSelector((store) => store.patient_list);
  const [selectedAssignTo1, setSelectedAssignTo1] = useState("");
  const [isDataUpdated, setIsDataUpdated] = useState(false);
  const [unique_id, setUniqueId] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingRowId, setLoadingRowId] = useState(null); // State to track which row is loading
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const yearDropdown = [];
  for (let i = 1; i <= 100; i++) {
    yearDropdown.push(i.toString());
  }
  const monthDropdown = [];
  for (let i = 0; i <= 11; i++) {
    monthDropdown.push(i.toString());
  }

  // const fetchedData = async () => {
  //   try {
  //     const response = await http.get("/patient_list");
  //     const { data } = response;
  //     dispatch(patientAllListActions.allPatientAllList(data.patientlist));
  //     setFilteredData(data.patientlist);
  //     setIsDataUpdated(false);
  //   } catch (error) {
  //     console.error("Error fetching data:", error);
  //   }
  // };
  // const fetchedData1 = async () => {
  //   try {
  //     const response = await http.get("/userData");
  //     const { data } = response;
  //     setAssign(data);
  //   } catch (error) {
  //     console.error("Error fetching data:", error);
  //   }
  // };
  // useEffect(() => {
  //   fetchedData();
  //   fetchedData1();
  // }, [isDataUpdated, dispatch]);
  const fetchData = useCallback(async () => {
    try {
      const [patientResponse, userResponse] = await Promise.all([
        http.get("/patient_list"),
        http.get("/userData"),
      ]);

      const patientData = patientResponse.data.patientlist;
      const userData = userResponse.data;

      dispatch(patientAllListActions.allPatientAllList(patientData));
      setFilteredData(patientData);
      setAssign(userData);
      setIsDataUpdated(false);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchData();
  }, [isDataUpdated, fetchData]);

  // Function to format date as "MMM DD YYYY" (e.g., "Nov 05 2024")
  const formatDate = (date) => {
    const options = { year: 'numeric', month: 'short', day: '2-digit' };
    return date ? new Date(date).toLocaleDateString('en-US', options) : "";
  };

  // Filtering logic with formatted date comparison and search criteria starts*******************************
  useEffect(() => {
    let filtered = patients;

    if (startDate && endDate) {
      const formattedStartDate = formatDate(startDate);
      const formattedEndDate = formatDate(endDate);

      filtered = filtered.filter(item => {
        const itemDate = formatDate(item.createdAt); // Adjust 'createdAt' to your date field
        return itemDate >= formattedStartDate && itemDate <= formattedEndDate;
      });
    }

    if (search) {
      filtered = filtered.filter(item =>
        item.patient_name.toLowerCase().includes(search.toLowerCase()) ||
        item.patient_id.toLowerCase().includes(search.toLowerCase()) ||
        item.patient_mobile.toLowerCase().includes(search.toLowerCase()) ||
        item.patient_department.toLowerCase().includes(search.toLowerCase()) ||
        item.patient_country.toLowerCase().includes(search.toLowerCase()) ||
        item.patient_email.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (activeTab === "all") {
      filtered = filtered.filter(patient => patient.assign_to.trim() === "");
    } else {
      filtered = filtered.filter(patient => patient.assign_to.trim() !== "");
    }

    setFilteredData(filtered);
  }, [patients, startDate, endDate, search, activeTab]);
  // Filtering logic with formatted date comparison and search criteria ends*******************************

  useEffect(() => {
    // Separate patients based on whether 'assign_to' is empty or not
    const unassignedPatients = patients.filter(
      (patient) => patient.assign_to.trim() === ""
    );
    const assignedPatients = patients.filter(
      (patient) => patient.assign_to.trim() !== ""
    );

    // Apply the search filter to unassigned patients
    const filteredUnassignedPatients = unassignedPatients.filter(
      (patient) =>
        patient.patient_id.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_name.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_mobile.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_department
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        patient.patient_country.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_email.toLowerCase().includes(search.toLowerCase())
    );

    // Apply the search filter to assigned patients
    const filteredAssignedPatients = assignedPatients.filter(
      (patient) =>
        patient.patient_id.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_name.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_mobile.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_department
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        patient.patient_country.toLowerCase().includes(search.toLowerCase()) ||
        patient.patient_email.toLowerCase().includes(search.toLowerCase())
    );

    // Update state with filtered results
    setFilteredData(
      activeTab === "all"
        ? filteredUnassignedPatients
        : filteredAssignedPatients
    );
  }, [patients, search, activeTab]);

  const handleRowSelected = (state) => {
    setSelectedRows(state.selectedRows);
  };

  // Inside handleAssignToChange function
  const handleAssignToChange = (selectedOption, row) => {
    setSelectedAssignTo1(selectedOption.value);
    // Create a copy of filteredData
    const updatedData = filteredData.map((item) => {
      if (item.unique_id === row.unique_id) {
        return { ...item, assign_to: selectedOption.value };
      }
      return item;
    });
    // Update the state with the modified data
    setFilteredData(updatedData);
  };

  // Assign_to Select...
  const handleAssignSelect = (selectedOption) => {
    setSelectedAssignTo({ selectedAssignTo: selectedOption.value });
  };

  // Check if assign and assign.userData are defined before filtering
  // const assignOptions =
  //   assign && assign.userData
  //     ? assign.userData
  //       .filter((ele) => ele.user_role === "Medical Assistant")
  //       .sort((a, b) => a.user_name.localeCompare(b.user_name))
  //       .map((ele) => ({
  //         label: ele.user_name,
  //         value: ele.user_name,
  //       }))
  //     : [];
  const assignOptions = useMemo(() => {
    if (!assign?.userData) return [];

    return assign.userData
      .filter(({ user_role }) => user_role === "Medical Assistant") // Filter first
      .map(({ user_name }) => ({ label: user_name, value: user_name })) // Map immediately
      .sort((a, b) => a.label.localeCompare(b.label)); // Sort last, only on necessary fields
  }, [assign]);

  const putData = async (url, obj) => {
    try {
      let response = await http.put(url, obj);
      if (response.status === 200) {
        // swal("Good job!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        setIsDataUpdated(true);
        navigate("/assigned_patients")
        window.location.reload();
        // Additional success logic
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 400) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({ visible: true, message: ex.response.data.message, type: "error" });
      }
    } finally {
      setLoading(false);
      setLoadingRowId(null); // Reset the loading row id once done
    }
  };
  const handleAssignTo = (e) => {
    e.preventDefault();
    const currentDate = new Date();
    const selectedRowsWithDate = selectedRows.map((row) => ({
      ...row,
      fromDate: currentDate, // Adding fromDate property to each row with the current date
    }));
    const name = decoded.user_name;
    const generatedBy = decoded.user_role;
    const email = decoded.user_email;
    setLoading(true);
    putData("/patientEdit", {
      selectedAssignTo: selectedAssignTo.selectedAssignTo,
      name,
      assigned_person_email: email,
      generatedBy,
      selectedRows: selectedRowsWithDate,
    });
  };
  const handleAssignToSingle = (row) => {
    const currentDate = new Date();
    const rowWithDate = {
      ...row,
      fromDate: currentDate,
    };
    const name = decoded.user_name;
    const generatedBy = decoded.user_role;
    const email = decoded.user_email;
    // Ensure `index` and `id` are valid
    setLoadingRowId(row.patient_id);
    putData("/patientEdit", {
      selectedAssignTo: selectedAssignTo1,
      name,
      assigned_person_email: email,
      generatedBy,
      selectedRows: [rowWithDate],
    });
  };

  const handleEdit = (unique_id) => {
    setUniqueId(unique_id);
  };

  const customStyles1 = {
    control: (provided) => ({
      ...provided,
      border: "1px solid #ccc",
      boxShadow: "none",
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

  const getDotColor = (row) => {
    // Count the number of matches for patient_email and patient_mobile
    const matchingPatients = filteredData.filter(
      (patient) =>
        patient.patient_email === row.patient_email ||
        patient.patient_mobile === row.patient_mobile
    );

    return matchingPatients.length > 1 ? "#009587" : "";
  };

  const columns = [
    {
      name: "PRN",
      selector: (row) => row.patient_id,
      sortable: true,
      wrap: true
    },
    {
      name: "Patient Name",
      selector: (row) => row.patient_name,
      sortable: true,
      wrap: true
    },
    {
      name: "Department",
      selector: (row) => row.patient_department,
      sortable: true,
      wrap: true
    },
    {
      name: "Mobile",
      selector: (row) => row.patient_mobile,
      sortable: true,
      wrap: true
    },
    {
      name: "Email",
      selector: (row) => row.patient_email,
      sortable: true,
      wrap: true
    },
    {
      name: "Relation",
      selector: (row) => row.relation,
      sortable: true,
      wrap: true
    },
    {
      name: "Created At",
      selector: row => {
        const dateTime = new Date(row.createdAt);
        const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
        const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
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
      name: "Action",
      cell: (row) => (
        <>
          <a
            className="btn btn-edit btn-xs"
            data-toggle="modal"
            data-target="#editPatient"
            onClick={() => handleEdit(row.unique_id)}
          >
            <i className="fa fa-pencil"></i>
          </a>
        </>
      ),
    },
    {
      name: "Assign to",
      cell: (row) => (
        <>
          <span
            className={`badge text-white mr-2`}
            style={{ backgroundColor: getDotColor(row) || 'transparent' }}
          >
            {getDotColor(row) ? 'M' : '\u2003'}
          </span>

          <Select
            styles={customStyles1}
            options={assignOptions}
            value={assignOptions.find(
              (option) => option.value === row.assign_to
            )}
            onChange={(selectedOption) =>
              handleAssignToChange(selectedOption, row)
            }
            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
          />
          <button
            className="ml-2 mx-1 btn btn-light w-50"
            onClick={() => handleAssignToSingle(row)}
          >
            {loadingRowId === row.patient_id ? (
              <span className="spinner-border spinner-border-sm"></span>
            ) : (
              <i className="fas fa-user-check"></i>
            )} →
          </button>
        </>
      ),
    },
  ];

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
          width: "280px !important",
          maxWidth: "280px !important",
          minWidth: "280px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-child(2)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        "&:nth-child(9)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    cells: {
      style: {
        "&:last-child": {
          width: "280px !important",
          maxWidth: "280px !important",
          minWidth: "280px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        "&:nth-child(2)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
        },
        "&:nth-child(9)": {
          width: "150px !important",
          maxWidth: "150px !important",
          minWidth: "150px !important",
          textAlign: "center !important",
          justifyContent: "center !important",
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    rows: {
      style: {
        '&:nth-of-type(odd)': {
          backgroundColor: '#e8faf5', // Odd row background color
        },
        '&:nth-of-type(even)': {
          backgroundColor: '#006a693d', // Even row background color
        },
      },
    },
  };

  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="d-inline">
              <div className="row">
                <div className="col-7">
                  <h2 className="p-2">Patient's List</h2>
                </div>
                <div className="col-5">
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
              className="separator mb-3 mt-2"
            />
          </div>
        </div>
        <div className="row">
          <div className="col-12">
            <div className="card mb-4">
              <ul className="nav nav-tabs card-header-tabs ml-0" role="tablist">
                <li className="nav-item">
                  <a
                    className={`nav-link ${activeTab === "all" ? "active" : ""
                      }`}
                    onClick={() => setActiveTab("all")}
                    style={{ cursor: "pointer" }}
                  >
                    All Patient
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className={`nav-link ${activeTab === "assigned" ? "active" : ""
                      }`}
                    onClick={() => setActiveTab("assigned")}
                    style={{ cursor: "pointer" }}
                  >
                    Assigned Patient
                  </a>
                </li>
              </ul>
              <div className="tab-content">
                {/* assigned -patients datatable */}
                <div
                  className={`tab-pane ${activeTab === "all" ? "show active" : ""
                    }`}
                  id="first"
                  role="tabpanel"
                >
                  <div className="card-body">
                    <DataTable
                      columns={columns}
                      data={filteredData}
                      pagination
                      paginationPerPage={200}
                      paginationRowsPerPageOptions={[50, 100, 200, 500]}
                      selectableRows
                      selectableRowsHighlight
                      highlightOnHover
                      subHeader
                      fixedHeader
                      subHeaderComponent={
                        <>
                          {/* Container for all form elements */}
                          <div className="patient-list-dataTable container d-flex flex-column flex-md-row justify-content-md-end align-items-center">
                            <div className="row">
                              {/* Date Pickers and Search Box */}
                              <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                                <DatePicker
                                  selected={startDate}
                                  onChange={(date) => setStartDate(date)}
                                  placeholderText="Start Date"
                                  className="form-control"
                                  isClearable
                                  dateFormat="MMM dd yyyy"
                                />
                              </div>
                              <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                                <DatePicker
                                  selected={endDate}
                                  onChange={(date) => setEndDate(date)}
                                  placeholderText="End Date"
                                  className="form-control"
                                  isClearable
                                  dateFormat="MMM dd yyyy"
                                />
                              </div>
                              <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Search..."
                                  value={search}
                                  onChange={(e) => setSearch(e.target.value)}
                                />
                              </div>

                              {/* Select Dropdown and Assign Button */}
                              {selectedRows.length > 0 && (
                                <>
                                  <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                                    <Select
                                      styles={{
                                        ...customStyles1,
                                        container: (provided) => ({
                                          ...provided,
                                        }),
                                      }}
                                      options={assignOptions}
                                      value={assignOptions.find((option) => option.value === selectedAssignTo)}
                                      onChange={handleAssignSelect}
                                      menuPortalTarget={document.body}
                                      menuPosition="fixed"
                                    />
                                  </div>
                                  <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                                    <button
                                      className="btn btn-primary rounded-pill w-100"
                                      onClick={handleAssignTo}
                                    >
                                      {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Assign'}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Alert message - Full width on all screens */}
                          {alert.visible && (
                            <div
                              className={`alert text-left alert-dismissible fade show my-2 w-100 ${alert.type === "success"
                                ? "alert-success"
                                : alert.type === "error"
                                  ? "alert-danger"
                                  : alert.type === "warning"
                                    ? "alert-warning"
                                    : "alert-info"
                                }`}
                              role="alert"
                            >
                              <strong className="mr-1">
                                {alert.type === "success" ? (
                                  <>
                                    <i className="fas fa-check-circle"></i> Success!
                                  </>
                                ) : alert.type === "error" ? (
                                  <>
                                    <i className="fas fa-exclamation-circle"></i> Error!
                                  </>
                                ) : alert.type === "warning" ? (
                                  <>
                                    <i className="fas fa-exclamation-triangle"></i> Warning!
                                  </>
                                ) : (
                                  <>
                                    <i className="fas fa-info-circle"></i> Info!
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
                        </>
                      }
                      customStyles={customStyles}
                      onSelectedRowsChange={handleRowSelected}
                    />

                  </div>
                </div>

                {/* assigned -patients datatable */}
                <div
                  className={`tab-pane ${activeTab === "assigned" ? "show active" : ""
                    }`}
                  id="second"
                  role="tabpanel"
                >
                  <div className="card-body">
                    <DataTable
                      columns={columns}
                      data={filteredData}
                      pagination
                      paginationPerPage={200} // Set default number of rows per page to 200
                      paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                      selectableRows
                      selectableRowsHighlight
                      highlightOnHover
                      subHeader
                      fixedHeader
                      subHeaderComponent={
                        <>
                          {/* <div className="mr-4">
                                                    <strong>Selected Rows:</strong> {selectedRows.length}
                                                </div> */}
                          <input
                            type="text"
                            className="form-control w-25"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                          />
                          {selectedRows.length > 0 && (
                            <>
                              <Select
                                styles={{
                                  ...customStyles1,
                                  container: (provided) => ({
                                    ...provided,
                                    width: 120,
                                    ...(customStyles1.container
                                      ? customStyles1.container(provided)
                                      : {}),
                                  }),
                                }}
                                className="ml-2"
                                options={assignOptions}
                                value={assignOptions.find(
                                  (option) => option.value === selectedAssignTo
                                )}
                                onChange={handleAssignSelect}
                                menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                menuPosition="fixed"
                              />
                              <div className="ml-3">
                                <button
                                  className="btn btn-primary rounded-pill"
                                  onClick={handleAssignTo}
                                >
                                  {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Assign'}
                                </button>
                              </div>
                            </>
                          )}
                        </>
                      }
                      customStyles={customStyles}
                      onSelectedRowsChange={handleRowSelected}
                    />
                  </div>
                  {/* Render your assigned patient list here */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditPatient
        unique_id={unique_id}
        decoded={decoded}
        datas={filteredData}
        setIsDataUpdated={setIsDataUpdated}
        yearDropdown={yearDropdown}
        monthDropdown={monthDropdown}
      />
    </>
  );
}

export default PatientList;
