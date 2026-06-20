import React, { useEffect, useState, useMemo } from "react";
import http from "../../services/httpService";
import { useDispatch, useSelector } from "react-redux";
import { appointmentActions } from "../../store/appointmentSlice";
import AppointmentCollapse from "./addForm";
import AppointmentTable from "./table";
import AppointmentEditCollapse from "./editForm";
import { useLocation } from "react-router-dom";

function MainAppointment({ decoded }) {
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.appointment);
    const [filteredData, setFilteredData] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [hospital, setHospital] = useState([]);
    const [company, setCompany] = useState([]);
    const [status, setStatus] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [consultations, setConsultations] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [isDataUpdated, setIsDataUpdated] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [
                    userDataRes,
                    appointmentRes,
                    hospitalRes,
                    companyRes,
                    doctorRes,
                    statusRes,
                    consultationRes
                ] = await Promise.all([
                    http.get("/userData"),
                    http.get("/appointment"),
                    http.get("/hospital"),
                    http.get("/company"),
                    http.get("/doctor_profile"),
                    http.get("/status"),
                    http.get("/online_consultation"),
                ]);

                const userData = userDataRes.data;
                const allAppointments = appointmentRes.data;
                const filteredPatientList = allAppointments.filter(patient => patient.assign_to !== "");

                let finalFilteredList = [];

                if (id) {
                    const match = allAppointments.find(patient => patient.unique_id === id);
                    if (match) {
                        finalFilteredList = [match];
                    }
                } else if (decoded.user_role === "Medical Assistant") {
                    finalFilteredList = filteredPatientList.filter(patient =>
                        userData.userData.some(assignEntry =>
                            assignEntry.user_email === decoded.user_email &&
                            assignEntry.user_name === patient.assign_to
                        )
                    );
                } else if (["Hospital Coordinator", "Data Manager", "Super Admin", "Admin"].includes(decoded.user_role)) {
                    finalFilteredList = allAppointments;
                }

                dispatch(appointmentActions.allAppointment(finalFilteredList));
                setHospital(hospitalRes.data);
                setCompany(companyRes.data);
                setDoctors(doctorRes.data);
                setStatus(statusRes.data);
                setConsultations(consultationRes.data);
                setAppointments(allAppointments);
                setIsDataUpdated(false);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [id, isDataUpdated, dispatch]);

    // Optimize filtering using useMemo
    const filteredResults = useMemo(() => {
        return data.filter((ele) =>
            (ele.patient_name || "").toLowerCase().includes(search.toLowerCase()) ||
            (ele.patient_department || "").toLowerCase().includes(search.toLowerCase()) ||
            (ele.doctor_name || "").toLowerCase().includes(search.toLowerCase()) ||
            (ele.patient_status || "").toLowerCase().includes(search.toLowerCase())
        ).reverse();
    }, [search, data]);

    useEffect(() => {
        setFilteredData(filteredResults);
    }, [filteredResults]);

    const handleEdit = (id) => setSelectedId(id);

    const updatePatientData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response?.data?.message || "Error occurred", "error");
        }
    };

    const handleUpdate = (data) => {
        updatePatientData(`/patientIndividual/${data.unique_id}`, data);
    };

    return (
        <div className="container-fluid">
            {/* Header */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Appointment</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#appointment" data-toggle="collapse">
                                    <i className="far fa-plus"></i> Add Appointment
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                </div>
            </div>

            {/* Appointment Components */}
            <AppointmentCollapse
                data={data}
                onHandleSubmit={handleUpdate}
                decoded={decoded}
                doctor={doctors}
                setIsDataUpdated={setIsDataUpdated}
                hospital={hospital}
                company={company}
            />
            <AppointmentEditCollapse
                data1={data}
                unique_id={selectedId}
                onHandleSubmit={handleUpdate}
                doctor={doctors}
            />
            <AppointmentTable
                setIsDataUpdated={setIsDataUpdated}
                filteredData={filteredData}
                setFilteredData={setFilteredData}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
                hospital={hospital}
                company={company}
                status={status}
                appointment={appointments}
                consultation={consultations}
            />
        </div>
    );
}

export default MainAppointment;

