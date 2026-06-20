import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import http from "../services/httpService";
import Select from 'react-select';
import Glide from '@glidejs/glide';
import '@glidejs/glide/dist/css/glide.core.min.css';
import '@glidejs/glide/dist/css/glide.theme.min.css';

// ChartJS.register(BarElement, CategoryScale, LinearScale, ArcElement, Title, Tooltip, Legend);
import { Bar, Pie } from "react-chartjs-2";
import {
    Chart as ChartJS,
    BarElement,
    CategoryScale,
    LinearScale,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Register components and plugins
ChartJS.register(
    BarElement,
    CategoryScale,
    LinearScale,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    ChartDataLabels // Register the datalabels plugin
);

const Dashboard = (decoded) => {
    const [patients, setPatients] = useState([]);
    const [users, setUsers] = useState([]);
    const [importedData, setImportFile] = useState([]);
    const [appointment, setAppointment] = useState([]);
    const [invitation, setInvitation] = useState([]);
    const [pickdrop, setPickDrop] = useState([]);
    const [online_consultation, setConsultation] = useState([]);
    const [doctor, setDoctor] = useState([]);
    const [hospital_response, setHospitalResponse] = useState([]);
    const [statusChartData, setStatusChartData] = useState(null);
    const [invoice_attendant, setInvoiceAttendant] = useState([]);
    const [medical_assistant, setMedicalAssistant] = useState('Overall');
    const [barChartData, setBarChartData] = useState(null);
    const [pieChartData, setPieChartData] = useState(null);
    const [pieAttendantChartData, setPieAttendantChartData] = useState(null);
    const [barMedicalAssistantChartData, setBarMedicalAssistantChartData] = useState(null);
    const [barDepartmentChartData, setBarDepartmentChartData] = useState(null);
    const navigate = useNavigate();

    const [startStatusDate, setStartStatusDate] = useState("");
    const [endStatusDate, setEndStatusDate] = useState("");

    const handleStartDateChange = useCallback((e) => {
        setStartStatusDate(e.target.value);
    }, []);

    const handleEndDateChange = useCallback((e) => {
        setEndStatusDate(e.target.value);
    }, []);

    const [gridTemplateColumns, setGridTemplateColumns] = useState('repeat(8, 1fr)');

    // ✅ Optimized resize handling with debounce
    const handleResize = useCallback(() => {
        const newGrid = window.innerWidth <= 767 ? '1fr' : 'repeat(8, 1fr)';
        setGridTemplateColumns(newGrid);
    }, []);

    useEffect(() => {
        const debounceResize = () => {
            clearTimeout(window.resizeTimer);
            window.resizeTimer = setTimeout(handleResize, 100);
        };

        handleResize();
        window.addEventListener('resize', debounceResize);
        return () => window.removeEventListener('resize', debounceResize);
    }, [handleResize]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [
                    responsePatients,
                    responseUsers,
                    responseImported,
                    responseAppointment,
                    responseInvitation,
                    responsePickDrop,
                    responseConsultation,
                    responseDoctor,
                    responseHospital,
                    responseAttendant
                ] = await Promise.all([
                    http.get("/patient_list"),
                    http.get("/userData"),
                    http.get("/users"),
                    http.get("/appointment"),
                    http.get("/invitation"),
                    http.get("/pickdrop"),
                    http.get("/online_consultation"),
                    http.get("/doctor_profile"),
                    http.get("/hospitalResponse"),
                    http.get("/invoices_attendant"),
                ]);

                const patientData = responsePatients.data.patientlist;
                const usersData = responseUsers.data.userData;
                const appointmentData = responseAppointment.data;
                const invitationData = responseInvitation.data;
                const pickDropData = responsePickDrop.data;
                const consultationData = responseConsultation.data;
                const hospitalData = responseHospital.data;
                const attendantData = responseAttendant.data;

                // Convert dates for comparison
                const parseDate = (date) => date ? new Date(date).setHours(0, 0, 0, 0) : null;
                const startDate = parseDate(startStatusDate);
                const endDate = parseDate(endStatusDate);

                // Filter function
                const filterByDate = (date) => {
                    const itemDate = parseDate(date);
                    return (
                        (!startDate || itemDate >= startDate) &&  // Start Date se badha ya equal ho
                        (!endDate || itemDate <= endDate)  // End Date se chhota ya equal ho
                    );
                };

                // Preserve medical_assistant selection
                const currentMedicalAssistant = medical_assistant;

                // Filtering all datasets
                const filteredPatients = patientData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.createdAt)
                );

                // const filteredUsers = usersData.filter(
                //     (ele) =>
                //         (currentMedicalAssistant === 'Overall' || ele.user_name === currentMedicalAssistant) &&
                //         filterByDate(ele.user_date)
                // );

                const filteredAppointments = appointmentData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.request_date)
                );

                const filteredInvitations = invitationData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.request_date)
                );

                const filteredPickDrops = pickDropData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.request_date)
                );

                const filteredConsultations = consultationData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.request_date)
                );

                const filteredHospitals = hospitalData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.sent_date)
                );

                const filteredAttendants = attendantData.filter(
                    (ele) =>
                        (currentMedicalAssistant === 'Overall' || ele.assign_to === currentMedicalAssistant) &&
                        filterByDate(ele.request_date)
                );

                // Set State
                setPatients(filteredPatients);
                setUsers(usersData);
                setAppointment(filteredAppointments);
                setInvitation(filteredInvitations);
                setPickDrop(filteredPickDrops);
                setConsultation(filteredConsultations);
                setHospitalResponse(filteredHospitals);
                setInvoiceAttendant(filteredAttendants);
                setImportFile(responseImported.data);
                setDoctor(responseDoctor.data);

            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();

        // Initialize Glide carousel
        const glideInstance = new Glide('.glide', {
            type: 'carousel',
            perView: 6,
            gap: 20,
            autoplay: 5000,
            breakpoints: {
                1024: { perView: 3 },
                768: { perView: 2 },
                480: { perView: 1 },
            },
        }).mount();

        // Cleanup Glide instance on unmount
        return () => {
            glideInstance.destroy();
        };
    }, [medical_assistant, startStatusDate, endStatusDate]);

    // useEffect(() => {
    //     if (patients.length > 0) {
    //         // Reinitialize Glide after patients are updated
    //         const glideInstance = new Glide('.glide', {
    //             type: 'carousel',
    //             perView: 4,
    //             gap: 20,
    //             autoplay: 3000,
    //             breakpoints: {
    //                 1024: { perView: 3 },
    //                 768: { perView: 2 },
    //                 480: { perView: 1 },
    //             },
    //         }).mount();

    //         return () => {
    //             glideInstance.destroy();
    //         };
    //     }
    // }, [patients]);

    const calculatePatientCount = useMemo(() => {
        return (statusKey) => {
            if (!patients.length) return 0;

            return patients.reduce((count, patient) => {
                if (decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin') {
                    return patient.patient_status === statusKey ? count + 1 : count;
                }
                return (patient.assign_to === decoded.decoded.user_name && patient.patient_status === statusKey) ? count + 1 : count;
            }, 0);
        };
    }, [patients, decoded.decoded.user_role, decoded.decoded.user_name]);

    const filterDataByRole = useMemo(() => {
        return (data) => {
            if (!data.length) return 0;

            return decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                ? data.length
                : data.reduce((count, item) => (item.assign_to === decoded.decoded.user_name ? count + 1 : count), 0);
        };
    }, [decoded.decoded.user_role, decoded.decoded.user_name]);

    //Bar Chart
    const operationalStatusData = useMemo(() => {
        const statusKeys = [
            "Not Connected", "Not Interested", "Not Picked", "Patient Callback", "Follow Up After", "Call Received",
            "On Medication", "Report Pending", "Report Received", "Report to Doctor", "TP Recevied", "TP Shared",
            "Passport Applied", "VISA Applied", "Ready to Come", "Ticket Shared", "Patient Arrived",
            "Physical Consultation", "Treatment Cancelled", "Treatment Inprogress", "Treatment Completed",
            "Patient Departed", "Tourism", "Other"
        ];

        return Object.fromEntries(statusKeys.map(key => [key, calculatePatientCount(key)]));
    }, [patients]); // `patients` ya jo bhi dependency hai use add karein

    const filteredPatients = useMemo(() => {
        return (decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin')
            ? patients
            : patients.filter(patient => patient.assign_to === decoded.decoded.user_name);
    }, [patients, decoded.decoded.user_role, decoded.decoded.user_name]);

    const departmentCount = useMemo(() => {
        return filteredPatients.reduce((acc, patient) => {
            const department = patient.patient_department || "Unknown";
            acc[department] = (acc[department] || 0) + 1;
            return acc;
        }, {});
    }, [filteredPatients]);

    const topDepartments = useMemo(() => {
        return Object.entries(departmentCount)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 10);
    }, [departmentCount]);

    const operationalData = useMemo(() => {
        const operationalDataKeys = ["Online Consultation", "Doctor Profile", "Pick & Drop", "Appointment", "Invitation", "Hospital Response", "Assigned Patient", "Patient List"];
        return Object.fromEntries(operationalDataKeys.map((key, i) => [
            key,
            [
                filterDataByRole(online_consultation),
                doctor.length || 0,
                filterDataByRole(pickdrop),
                filterDataByRole(appointment),
                filterDataByRole(invitation),
                filterDataByRole(hospital_response),
                // patients.filter(p => p.assign_to).length,
                filterDataByRole(patients.filter(patient => patient.assign_to !== '')),
                filterDataByRole(patients)
            ][i]
        ]));
    }, [patients, online_consultation, doctor, pickdrop, appointment, invitation, hospital_response]);

    // Memoize filtered assistants
    const filteredAssistants = useMemo(() => {
        return ["Super Admin", "Admin"].includes(decoded.decoded.user_role)
            ? users.filter(user => user.user_role === "Medical Assistant")
            : users.filter(assistant =>
                assistant.user_role === "Medical Assistant" &&
                assistant.user_email === decoded.decoded.user_email
            );
    }, [users, decoded.decoded.user_role, decoded.decoded.user_email]);

    // Memoized Invoice Pie Data
    const invoiceAttendantData = useMemo(() => {
        const filteredAttendantData = (decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin')
            ? invoice_attendant
            : invoice_attendant.filter(item => item.assign_to === decoded.decoded.user_name);

        return ["Paid", "Unpaid", "Free"].map(status =>
            filteredAttendantData.filter(item => item.attendant_invoice_status === status).length
        );
    }, [invoice_attendant, decoded.decoded.user_role, decoded.decoded.user_name]);

    const pieDataLabels = useMemo(() => ["Patient List", "Appointment"], []);

    const pieDataValues = useMemo(() => [
        filterDataByRole(patients),
        filterDataByRole(appointment),
    ], [patients, appointment]);

    const pieDataLabelsWithPercentage = useMemo(() => {
        const totalPieCount = pieDataValues.reduce((acc, curr) => acc + curr, 0) || 1; // Avoid division by zero
        return pieDataLabels.map((label, index) => {
            const percentage = ((pieDataValues[index] / totalPieCount) * 100).toFixed(2);
            return `${label} (${pieDataValues[index]}) ${percentage}%`;
        });
    }, [pieDataLabels, pieDataValues]);

    useEffect(() => {
        const fetchData = async () => {
            if (![patients, online_consultation, doctor, pickdrop, appointment, invitation, hospital_response].every(Boolean)) {
                console.log("Waiting for data to load...");
                return;
            }

            try {
                // Extract labels and data
                const truncateDepartment = (name, maxLength = 12) =>
                    name.length > maxLength ? name.slice(0, maxLength) + "..." : name;

                const labels = topDepartments.map(([department]) => truncateDepartment(department));

                const data = topDepartments.map(([, count]) => count);

                // Batch setState updates to reduce re-renders
                setBarDepartmentChartData(prev => ({
                    ...prev,
                    labels,
                    datasets: [{
                        label: "Top Departments",
                        data,
                        backgroundColor: "rgba(75, 192, 192, 0.6)",
                        borderColor: "rgba(75, 192, 192, 1)",
                        borderWidth: 1,
                    }]
                }));

                setStatusChartData({
                    labels: Object.keys(operationalStatusData),
                    datasets: [
                        {
                            label: "Operational Status",
                            data: Object.values(operationalStatusData),
                            backgroundColor: Array(Object.keys(operationalStatusData).length).fill("#01a0b7"),
                            borderWidth: 1,
                        },
                    ],
                });

                setBarChartData(prev => ({
                    ...prev,
                    labels: Object.keys(operationalData),
                    datasets: [{
                        label: "Operational Status",
                        data: Object.values(operationalData),
                        backgroundColor: Array(Object.keys(operationalData).length).fill("#01a0b7"),
                        borderWidth: 1,
                    }]
                }));

                setPieChartData({
                    labels: pieDataLabelsWithPercentage,
                    datasets: [
                        {
                            data: pieDataValues,
                            backgroundColor: ["#01a0b7", "#73d768"],
                            hoverBackgroundColor: ["#01a0b7", "#73d768"],
                        },
                    ],
                });

                // Calculate performance data efficiently
                const datasets = filteredAssistants.map((assistant, index) => ({
                    label: assistant.user_name,
                    data: ["Assigned Patient", "Hospital Response", "Invitation", "Appointment", "Pick & Drop", "Online Consultation"].map(category => {
                        switch (category) {
                            case "Assigned Patient": return patients.filter(patient => patient.assign_to === assistant.user_name).length;
                            case "Hospital Response": return hospital_response.filter(response => response.assign_to === assistant.user_name).length;
                            case "Invitation": return invitation.filter(invite => invite.assign_to === assistant.user_name).length;
                            case "Appointment": return appointment.filter(app => app.assign_to === assistant.user_name).length;
                            case "Pick & Drop": return pickdrop.filter(pick => pick.assign_to === assistant.user_name).length;
                            case "Online Consultation": return online_consultation.filter(consult => consult.assign_to === assistant.user_name).length;
                            default: return 0;
                        }
                    }),
                    backgroundColor: getColor(index),
                    borderWidth: 1,
                }));

                // Batch update medical assistant performance chart
                setBarMedicalAssistantChartData(prev => ({
                    ...prev,
                    labels: ["Assigned Patient", "Hospital Response", "Invitation", "Appointment", "Pick & Drop", "Online Consultation"],
                    datasets
                }));

                setPieAttendantChartData(prev => ({
                    ...prev,
                    labels: ["Paid", "Unpaid", "Free"].map((label, i) => {
                        const percentage = ((invoiceAttendantData[i] / invoiceAttendantData.reduce((a, b) => a + b, 0)) * 100).toFixed(2);
                        return `${label} (${invoiceAttendantData[i]}) ${percentage}%`;
                    }),
                    datasets: [{
                        data: invoiceAttendantData,
                        backgroundColor: ["#01a0b7", "#73d768", "#f67019"],
                        hoverBackgroundColor: ["#01a0b7", "#73d768", "#f67019"],
                    }]
                }));

            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [patients, online_consultation, doctor, pickdrop, appointment, invitation, hospital_response, invoice_attendant, users]);


    const getColor = useCallback((index) => {
        const colors = ["#4dc9f6", "#f67019", "#f53794", "#537bc4", "#acc236", "#166a8f"];
        return colors[index % colors.length];
    }, []);

    const handleMedicalAssistantSelect = useCallback((selectedOption) => {
        setMedicalAssistant(selectedOption.value);
    }, []);

    const medicalAssistantOptions = useMemo(() => [
        { label: 'Overall', value: 'Overall' },
        ...users
            .filter(user => user.user_role === 'Medical Assistant')
            .sort((a, b) => a.user_name.localeCompare(b.user_name))
            .map(ele => ({
                label: ele.user_name,
                value: ele.user_name
            }))
    ], [users]);

    const customStyles1 = useMemo(() => ({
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
    }), []);

    const customStyles = useMemo(() => ({
        width: '50%',
        height: 'auto',
        margin: '0 auto',
    }), []);

    // REDIRECT TO OTHER PAGE LOGIC BASED ON FILTERATION STARTS
    const handleRedirectToAssignedPatient = () => {
        navigate("/assigned_patients")
    }

    const handleRedirectToDoctorProfile = () => {
        navigate("/doctors_profile")
    }

    const handleRedirect = (text) => {
        const isAdmin = ["Super Admin", "Admin"].includes(decoded.decoded.user_role);
        const filterByUser = (data) => isAdmin ? data : data.filter(patient => patient.assign_to === decoded.decoded.user_name);

        const dataMap = {
            totalpatient: patients,
            assignedpatient: patients,
            "Hospital Response": hospital_response,
            Invitation: invitation,
            Appointment: appointment,
            "Pick & Drop": pickdrop,
            "Online Consultation": online_consultation
        };

        const filteredResponse = filterByUser(dataMap[text] || []);

        const navigationPaths = {
            "Hospital Response": "/response_patients",
            Invitation: "/invitation",
            Appointment: "/appointment",
            "Pick & Drop": "/pickdrop",
            "Online Consultation": "/online_consultation",
            default: "/assigned_patients"
        };

        const navigatePath = navigationPaths[text] || navigationPaths.default;

        navigate(navigatePath, { state: { hospital_response: filteredResponse } });
    };

    const handleRedirectAttendant = (text) => {
        const isAdmin = ["Super Admin", "Admin"].includes(decoded.decoded.user_role);

        let filteredResponse = invoice_attendant
            .filter(patient => patient.attendant_invoice_status === text)
            .filter(patient => isAdmin || patient.assign_to === decoded.decoded.user_name);

        navigate("/invoice_attendant", { state: { invoices: filteredResponse } });
    };

    // const handleBarClick = (event, elements) => {
    //     if (elements.length > 0) {
    //         const clickedIndex = elements[0].index;
    //         const clickedStatus = statusChartData.labels[clickedIndex]; // Get the status label

    //         // Navigate and pass status as state
    //         navigate("/assigned_patients", { state: { status: clickedStatus } });
    //     }
    // };
    const handleBarClick = (statusOrEvent, elements) => {
        let clickedStatus = "";

        // If triggered by ChartJS bar click
        if (elements && elements.length > 0) {
            const clickedIndex = elements[0].index;
            clickedStatus = statusChartData.labels[clickedIndex];
        }
        // If called directly from <li> click
        else if (typeof statusOrEvent === "string") {
            clickedStatus = statusOrEvent;
        }

        if (clickedStatus) {
            navigate("/assigned_patients", { state: { status: clickedStatus } });
        }
    };

    const handleDepartmentBarClick = (event, elements) => {
        if (elements.length > 0) {
            const clickedIndex = elements[0].index;
            const clickedDepartment = barDepartmentChartData.labels[clickedIndex]; // Get the status label

            // Navigate and pass status as state
            navigate("/assigned_patients", { state: { department: clickedDepartment } });
        }
    };
    const handleHover = (event, elements) => {
        event.native.target.style.cursor = elements.length ? "pointer" : "default";
    };
    // REDIRECT TO OTHER PAGE LOGIC BASED ON FILTERATION ENDS

    const inputStyles = {
        width: '100%',
        boxSizing: 'border-box',
        appearance: 'none',
        WebkitAppearance: 'none', // Ensures consistent appearance on iOS Safari
        maxWidth: '100%',
    };

    const labelStyles = {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: 'bold',
    };

    // Function to handle delete
    const postDelete = async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
               window.location.reload();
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
    }

    // Function to handle delete confirmation
    const handleDeleteAllDataForTesting = async () => {
        const confirmDelete = await swal({
            title: "Are you sure?",
            text: "Do you want to delete data?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        });

        if (confirmDelete) {
            postDelete("/delete-testing-data");
        }
    }

    return (
        <>
            <div className="container-fluid">
                {decoded?.decoded?.user_role === 'Super Admin' &&
                    <div className="row">
                        <div className="col-12">
                            <div className="d-inline">
                                <div className="row">
                                    <div className="col-6">
                                        <h2 className="p-2"></h2>
                                    </div>
                                    <div className="col-6">
                                        <button className="btn btn-primary btn-sm float-right btn-multiple-state mb-3" type="button" onClick={handleDeleteAllDataForTesting}>
                                            <b>DELETE FOR TESTING</b>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                        </div>
                    </div>
                }
                {/* Row 1 */}
                <div className="row">
                    <div className="col-12">
                        <div className="card mb-3">
                            <div className="card-body">
                                <div className="row">
                                    {/* FROM Date Picker */}
                                    <div className="col-lg-4 col-md-4 col-sm-12 col-12 mb-3">
                                        <label htmlFor="from-date" style={labelStyles}>FROM</label>
                                        <input
                                            type="date"
                                            id="startStatusDate"
                                            className="form-control text-uppercase"
                                            style={inputStyles}
                                            value={startStatusDate}
                                            onChange={handleStartDateChange}
                                            placeholder="YYYY-MM-DD"
                                            onFocus={(e) => (e.target.type = "date")}
                                            onBlur={(e) => (e.target.value ? (e.target.type = "date") : (e.target.type = "text"))}
                                        />
                                    </div>

                                    {/* TO Date Picker */}
                                    <div className="col-lg-4 col-md-4 col-sm-12 col-12 mb-3">
                                        <label htmlFor="to-date" style={labelStyles}>TO</label>
                                        <input
                                            type="date"
                                            id="endStatusDate"
                                            className="form-control text-uppercase"
                                            style={inputStyles}
                                            value={endStatusDate}
                                            onChange={handleEndDateChange}
                                            placeholder="YYYY-MM-DD"
                                            onFocus={(e) => (e.target.type = "date")}
                                            onBlur={(e) => (e.target.value ? (e.target.type = "date") : (e.target.type = "text"))}
                                        />
                                    </div>

                                    {/* Dropdown */}
                                    <div className="col-lg-4 col-md-4 col-sm-12 col-12 mb-3">
                                        <label htmlFor="medical-assistant-select" style={labelStyles}>MEDICAL ASSISTANT</label>
                                        <Select
                                            id="medical-assistant-select"
                                            styles={customStyles1}
                                            options={medicalAssistantOptions}
                                            value={
                                                decoded.decoded.user_role !== 'Super Admin' && decoded.decoded.user_role !== 'Admin'
                                                    ? medicalAssistantOptions.find(option => option.value === decoded.decoded.user_name) || ''
                                                    : medicalAssistantOptions.find(option => option.value === medical_assistant) || medicalAssistantOptions.find(option => option.value === 'Overall')
                                            }
                                            onChange={handleMedicalAssistantSelect}
                                            isDisabled={decoded.decoded.user_role !== 'Super Admin' && decoded.decoded.user_role !== 'Admin'}
                                            menuPortalTarget={document.body}
                                            menuPosition="fixed"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* <div className="row">
                    <div className="col-12 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <div
                                    className="icon-cards-row"
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: gridTemplateColumns,
                                        gap: '10px',
                                    }}
                                >
                                    <div className="card text-white" style={{ backgroundColor: '#845EC2' }} onClick={() => handleRedirectToAssignedPatient()}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? patients.length
                                                    : patients.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">TOTAL <br /> PATIENT</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#11B918' }} onClick={() => handleRedirectToAssignedPatient()}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? patients.length
                                                    : patients.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">ASSIGNED <br /> PATIENT</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#ffc032' }} onClick={() => navigate("/response_patients")}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? hospital_response.length
                                                    : hospital_response.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">HOSPITAL <br /> RESPONSE</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#ff131b' }} onClick={() => navigate("/invitation")}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? invitation.length
                                                    : invitation.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">VIL <br /> REQUEST</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#00d0ff' }} onClick={() => navigate("/appointment")}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? appointment.length
                                                    : appointment.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">APPOINTMENT</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#d0d345' }} onClick={() => navigate("/pickdrop")}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? pickdrop.length
                                                    : pickdrop.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">PICK UP <br /> & DROP</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#95935d' }} onClick={() => navigate("/online_consultation")}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                    ? online_consultation.length
                                                    : online_consultation.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                            </p>
                                            <p className="card-text text-white">ONLINE <br /> CONSULTATION</p>
                                        </div>
                                    </div>
                                    <div className="card text-white" style={{ backgroundColor: '#ffb895' }} onClick={() => handleRedirectToDoctorProfile()}>
                                        <div className="card-body text-center">
                                            <p className="lead text-white font-weight-bold">
                                                {doctor.length}
                                            </p>
                                            <p className="card-text text-white">DOCTOR <br /> PROFILE</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}
                {/* Row 2 Ends */}

                {/* Row 2 */}
                <div className="row">
                    <div className="col-12 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <div className="icon-cards-row">
                                    <div className="glide dashboard-numbers">
                                        <div className="glide__track" data-glide-el="track">
                                            <ul className="glide__slides">
                                                <li className="glide__slide" onClick={() => handleRedirectToAssignedPatient()}>
                                                    <span className="card text-white" style={{ backgroundColor: '#845EC2' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? patients.length
                                                                    : patients.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">TOTAL PATIENT</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>

                                                <li className="glide__slide" onClick={() => handleBarClick("Treatment Cancelled")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#fc2a0d' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? (() => {
                                                                        const count = patients.filter(patient => patient.patient_status === 'Treatment Cancelled').length;
                                                                        return count;
                                                                    })()
                                                                    : (() => {
                                                                        const filteredPatients = patients.filter(patient => patient.assign_to === decoded.decoded.user_name && patient.patient_status === 'Treatment Cancelled').length;
                                                                        return filteredPatients;
                                                                    })()
                                                                }
                                                            </p>
                                                            <p className="card-text mb-0 text-white">TREATMENT CANCELLED</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => handleBarClick("Treatment InProgress")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#7eba53' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? (() => {
                                                                        const count = patients.filter(patient => patient.patient_status === 'Treatment InProgress').length;
                                                                        return count;
                                                                    })()
                                                                    : (() => {
                                                                        const filteredPatients = patients.filter(patient => patient.assign_to === decoded.decoded.user_name && patient.patient_status === 'Treatment InProgress').length;
                                                                        return filteredPatients;
                                                                    })()
                                                                }
                                                            </p>
                                                            <p className="card-text mb-0 text-white">TREATMENT INPROGRESS</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => handleBarClick("Treatment InProgress")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#7991a8' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? (() => {
                                                                        const count = patients.filter(patient => patient.patient_status === 'Treatment Completed').length;
                                                                        return count;
                                                                    })()
                                                                    : (() => {
                                                                        const filteredPatients = patients.filter(patient => patient.assign_to === decoded.decoded.user_name && patient.patient_status === 'Treatment Completed').length;
                                                                        return filteredPatients;
                                                                    })()
                                                                }
                                                            </p>
                                                            <p className="card-text mb-0 text-white">TREATMENT COMPLETED</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>

                                                <li className="glide__slide" onClick={() => handleRedirectToAssignedPatient()}>
                                                    <span className="card text-white" style={{ backgroundColor: '#11B918' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? patients.filter(patient => patient.assign_to !== '').length
                                                                    : patients.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">ASSIGNED PATIENT</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>

                                                <li className="glide__slide" onClick={() => navigate("/response_patients")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#955706' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? hospital_response.length
                                                                    : hospital_response.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">HOSPITAL RESPONSE</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => navigate("/invitation")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#951006' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? invitation.length
                                                                    : invitation.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">VIL REQUEST</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => navigate("/appointment")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#00d0ff' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? appointment.length
                                                                    : appointment.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">APPOINTMENT</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => navigate("/pickdrop")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#d0d345' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? pickdrop.length
                                                                    : pickdrop.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">PICK UP & DROP</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => navigate("/online_consultation")}>
                                                    <span className="card text-white" style={{ backgroundColor: '#95935d' }}>
                                                        <div className="card-body text-center">
                                                            <p className="lead text-white font-weight-bold">
                                                                {decoded.decoded.user_role === 'Super Admin' || decoded.decoded.user_role === 'Admin'
                                                                    ? online_consultation.length
                                                                    : online_consultation.filter(patient => patient.assign_to === decoded.decoded.user_name).length}
                                                            </p>
                                                            <p className="card-text mb-0 text-white">ONLINE CONSULTATION</p>
                                                            {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                        </div>
                                                    </span>
                                                </li>
                                                <li className="glide__slide" onClick={() => handleRedirectToDoctorProfile()}>
                                                    <span className="card text-white" style={{ backgroundColor: '#ffb895' }}>
                                                        <div className="card-body text-center">
                                                            <>
                                                                <p className="lead text-white font-weight-bold">
                                                                    {doctor.length}
                                                                </p>
                                                                <p className="card-text mb-0 text-white">DOCTOR PROFILE</p>
                                                                {/* <span className="badge badge-pill position-absolute badge-top-left" style={{ backgroundColor: "white", color: "black", border: "1px solid black" }}>Live</span> */}
                                                            </>
                                                        </div>
                                                    </span>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row text-center">
                    {/* Bar Chart Card */}
                    <div className="col-md-6 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">Operational Status</h5>
                                {barChartData ? (
                                    <Bar
                                        data={barChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    display: false, // Disable the legend to hide labels
                                                    labels: {
                                                        boxWidth: 10, // Reduce the width of the legend icon
                                                        boxHeight: 10, // Reduce the height of the legend icon
                                                        font: {
                                                            size: 15, // Adjust label font size if needed
                                                        },
                                                    },
                                                },
                                            },
                                            indexAxis: "y", // Horizontal bars
                                            scales: {
                                                y: {
                                                    title: {
                                                        display: true,
                                                        text: "Status", // Label for the y-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        beginAtZero: true,
                                                    },
                                                },
                                                x: {
                                                    title: {
                                                        display: true,
                                                        text: "Count", // Label for the x-axis

                                                    },
                                                    ticks: {
                                                        mirror: false, // Make labels appear on the default side
                                                    },
                                                },
                                            },
                                            onClick: (event, elements) => {
                                                if (elements.length > 0) {
                                                    const index = elements[0].index; // Get the index of the clicked bar
                                                    const clickedLabel = barChartData.labels[index]; // Get the corresponding label (status)

                                                    if (clickedLabel === "Assigned Patient" || clickedLabel === "Patient List") {
                                                        handleRedirectToAssignedPatient();
                                                    } else if (clickedLabel === "Doctor Profile") {
                                                        handleRedirectToDoctorProfile();
                                                    } else {
                                                        handleRedirect(clickedLabel); // Pass the label to handleRedirect
                                                    }
                                                }
                                            },
                                            onHover: handleHover, // Show pointer on hover
                                        }}
                                    />
                                ) : (
                                    <p>Loading Bar Chart...</p>
                                )}

                            </div>
                        </div>
                    </div>

                    {/* Pie Chart Card */}
                    <div className="col-md-6 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">Patient vs Appointment</h5>
                                {pieChartData ? (
                                    <Pie
                                        data={pieChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    position: 'bottom', // Move the labels below the chart
                                                    labels: {
                                                        boxWidth: 10, // Reduce the width of the legend icon
                                                        boxHeight: 10, // Reduce the height of the legend icon
                                                        font: {
                                                            size: 15, // Adjust label font size if needed
                                                        },
                                                    },
                                                },
                                            },
                                            onClick: (event, elements) => {
                                                if (elements.length > 0) {
                                                    const index = elements[0].index; // Get the index of the clicked pie slice
                                                    let clickedLabel = pieChartData.labels[index]; // Get the corresponding label (status)

                                                    // Extract only the text before the first "(" to remove count and percentage
                                                    clickedLabel = clickedLabel.split(" (")[0];

                                                    if (clickedLabel === "Patient List") {
                                                        handleRedirectToAssignedPatient();
                                                    } else {
                                                        handleRedirect(clickedLabel); // Pass the label to handleRedirect
                                                    }
                                                }
                                            },
                                            onHover: handleHover, // Show pointer on hover
                                        }}
                                        style={customStyles} // Apply custom styles
                                    />
                                ) : (
                                    <p>Loading Pie Chart...</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row text-center">
                    {/* Bar Chart Card */}
                    <div className="col-md-12 mb-3">
                        <div className="card">
                            <div className="card-body h-100">
                                <h5 className="card-title">Call Status Count</h5>
                                {statusChartData ? (
                                    <Bar
                                        data={statusChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    display: false, // Disable the legend to hide labels
                                                },
                                            },
                                            maintainAspectRatio: false, // Disable automatic aspect ratio
                                            indexAxis: "x", // Vertical bars (default orientation)
                                            layout: {
                                                padding: {
                                                    top: 10,
                                                    bottom: 10,
                                                },
                                            },
                                            scales: {
                                                y: {
                                                    title: {
                                                        display: true,
                                                        text: "Count", // Label for the y-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        beginAtZero: true,
                                                    },
                                                },
                                                x: {
                                                    title: {
                                                        display: true,
                                                        text: "Call Status", // Label for the x-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        mirror: false, // Labels on default side
                                                    },
                                                },
                                            },
                                            onClick: handleBarClick, // Handle click event
                                            onHover: handleHover, // Show pointer on hover
                                        }}
                                        style={{ maxHeight: "80%" }} // Optional style for limiting chart height
                                    />
                                ) : (
                                    <p>Loading Bar Chart...</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row text-center">
                    {/* Bar Chart Card */}
                    <div className="col-md-12 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">Operational Performance Medical Assistance</h5>
                                {barMedicalAssistantChartData ? (
                                    <Bar
                                        data={barMedicalAssistantChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    position: 'bottom', // Disable the legend to hide labels
                                                    labels: {
                                                        boxWidth: 10, // Reduce the width of the legend icon
                                                        boxHeight: 10, // Reduce the height of the legend icon
                                                        font: {
                                                            size: 15, // Adjust label font size if needed
                                                        },
                                                    },
                                                },
                                            },
                                            indexAxis: "x", // Horizontal bars
                                            scales: {
                                                y: {
                                                    title: {
                                                        display: true,
                                                        text: "Count", // Label for the y-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        beginAtZero: true,
                                                    },
                                                },
                                                x: {
                                                    title: {
                                                        display: true,
                                                        text: "Status", // Label for the x-axis

                                                    },
                                                    ticks: {
                                                        mirror: false, // Make labels appear on the default side
                                                    },
                                                },
                                            },
                                        }}
                                    // style={customStyles} // Apply custom styles
                                    />
                                ) : (
                                    <p>Loading Bar Chart...</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row text-center">
                    {/* Bar Chart Card */}
                    <div className="col-md-6 mb-3">
                        <div className="card">
                            <div className="card-body h-100">
                                <h5 className="card-title">Department Status Count</h5>
                                {barDepartmentChartData ? (
                                    <Bar
                                        data={barDepartmentChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    display: false, // Disable the legend to hide labels
                                                },
                                            },
                                            maintainAspectRatio: false, // Disable automatic aspect ratio
                                            indexAxis: "x", // Vertical bars (default orientation)
                                            layout: {
                                                padding: {
                                                    top: 10,
                                                    bottom: 10,
                                                },
                                            },
                                            scales: {
                                                y: {
                                                    title: {
                                                        display: true,
                                                        text: "Count", // Label for the y-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        beginAtZero: true,
                                                    },
                                                },
                                                x: {
                                                    title: {
                                                        display: true,
                                                        text: "Department Status", // Label for the x-axis
                                                        color: "rgba(108, 117, 125, 1)", // Secondary color (e.g., gray)
                                                        font: {
                                                            size: 15, // Increase the font size of the y-axis label
                                                        },
                                                    },
                                                    ticks: {
                                                        mirror: false, // Labels on default side
                                                    },
                                                },
                                            },
                                            onClick: handleDepartmentBarClick, // Handle click event
                                            onHover: handleHover, // Show pointer on hover
                                        }}
                                        style={{ maxHeight: "80%" }} // Optional style for limiting chart height
                                    />
                                ) : (
                                    <p>Loading Bar Chart...</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Pie Chart Card */}
                    <div className="col-md-6 mb-3">
                        <div className="card h-100">
                            <div className="card-body">
                                <h5 className="card-title">Attendant Invoice</h5>
                                {pieAttendantChartData ? (
                                    <Pie
                                        data={pieAttendantChartData}
                                        options={{
                                            responsive: true,
                                            plugins: {
                                                legend: {
                                                    position: 'bottom', // Disable the legend to hide labels
                                                    labels: {
                                                        boxWidth: 10, // Reduce the width of the legend icon
                                                        boxHeight: 10, // Reduce the height of the legend icon
                                                        font: {
                                                            size: 15, // Adjust label font size if needed
                                                        },
                                                    },
                                                },
                                            },
                                            onClick: (event, elements) => {
                                                if (elements.length > 0) {
                                                    const index = elements[0].index; // Get the index of the clicked pie slice
                                                    let clickedLabel = pieChartData.labels[index]; // Get the corresponding label (status)

                                                    // Extract only the text before the first "(" to remove count and percentage
                                                    clickedLabel = clickedLabel.split(" (")[0];
                                                    handleRedirectAttendant(clickedLabel); // Pass the label to handleRedirect
                                                }
                                            },
                                            onHover: handleHover, // Show pointer on hover
                                        }}
                                        style={customStyles} // Apply custom styles
                                    />
                                ) : (
                                    <p>Loading Pie Chart...</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
