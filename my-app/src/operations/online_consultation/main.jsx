import React, { useEffect, useState, useMemo, useCallback } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { consultationActions } from '../../store/onlineConsultationSlice';
import ConsultationCollapse from './addForm';
import ConsultationEditCollapse from './editForm';
import ConsultationTable from './table';
import { useLocation } from 'react-router-dom';

function MainConsultation({ decoded }) {
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.online_consultation);

    const [id1, setID1] = useState("");
    const [updateData, setUpdate] = useState(false);
    const [company, setCompany] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [appointment, setAppointment] = useState([]);
    const [consultation, setConsultation] = useState([]);
    const [doctor, setDoctor] = useState([]);

    const fetchData = useCallback(async () => {
        try {
            const [
                userData,
                patientData,
                companyData,
                hospitalData,
                consultationData,
                doctorData,
                appointmentData
            ] = await Promise.all([
                http.get("/userData"),
                http.get("/online_consultation"),
                http.get("/company"),
                http.get("/hospital"),
                http.get("/online_consultation"),
                http.get("/doctor_profile"),
                http.get("/appointment"),
            ]);
    
            const filteredPatientList = patientData.data.filter(patient => patient.assign_to !== '');
            let finalFilteredList = [];
    
            if (id) {
                const match = patientData.data.find(patient => patient.unique_id === id);
                if (match) {
                    finalFilteredList = [match];
                }
            } else if (decoded.user_role === 'Medical Assistant') {
                finalFilteredList = filteredPatientList.filter(patient =>
                    userData.data.userData.some(assignEntry =>
                        assignEntry.user_email === decoded.user_email &&
                        assignEntry.user_name === patient.assign_to
                    )
                );
            } else {
                finalFilteredList = patientData.data;
            }
    
            dispatch(consultationActions.allConsultation(finalFilteredList));
            setCompany(companyData.data);
            setHospital(hospitalData.data);
            setConsultation(consultationData.data);
            setDoctor(doctorData.data);
            setAppointment(appointmentData.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [id, decoded.user_role, decoded.user_email, dispatch]);    

    useEffect(() => {
        fetchData();
    }, [updateData, fetchData]);

    const filteredData = useMemo(() => {
        return data
            .filter((ele) =>
                (ele.patient_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
                (ele.patient_department?.toLowerCase() || '').includes(search.toLowerCase()) ||
                (ele.doctor_name1?.toLowerCase() || '').includes(search.toLowerCase()) ||
                (ele.patient_status?.toLowerCase() || '').includes(search.toLowerCase())
            )
            .reverse();
    }, [search, data]);

    const handleEdit = (id) => {
        setID1(id);
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            swal("Success!", response.data.message, "success");
        } catch (ex) {
            swal("Oops", ex.response?.data?.message || "An error occurred", "error");
        }
    };

    const handleUpdate = (data) => {
        putData(`/patientIndividual/${data.unique_id}`, data);
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Online Consultation</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#appointment" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Consultation
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <ConsultationCollapse data={data} onHandleSubmit={handleUpdate} decoded={decoded} setUpdate={setUpdate} doctor={doctor} company={company} />
            <ConsultationEditCollapse data1={data} unique_id={id1} onHandleSubmit={handleUpdate} setUpdate={setUpdate} />
            <ConsultationTable
                filteredData={filteredData}
                setFilteredData={() => { }}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
                company={company}
                hospital={hospital}
                setUpdate={setUpdate}
                appointment={appointment}
                consultation={consultation}
            />
        </div>
    );
}

export default MainConsultation;
