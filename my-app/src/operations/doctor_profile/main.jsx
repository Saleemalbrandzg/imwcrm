import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import http from "../../services/httpService";
import { doctorActions } from "../../store/doctor_profile";
import DoctorCollapse from "./addForm";
import DoctorEditCollapse from "./editForm";
import DoctorTable from "./table";

function MainDoctor({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.doctor_profile);

    const [id1, setID] = useState("");
    const [department, setDepartment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [company, setCompany] = useState([]);
    const [isUpdate, setUpdated] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Using Promise.all to make concurrent API requests
                const [
                    depResponse,
                    hospResponse,
                    doctorResponse,
                    companyResponse,
                ] = await Promise.all([
                    http.get("/department"),
                    http.get("/hospital"),
                    http.get("/doctor_profile"),
                    http.get("/company"),
                ]);

                // Dispatching doctor profile data to Redux store
                dispatch(doctorActions.allDoctor(doctorResponse.data));

                // Setting other state variables
                setDepartment(depResponse.data);
                setHospital(hospResponse.data);
                setCompany(companyResponse.data);
                setUpdated(false);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [isUpdate, dispatch]);

    // Using useMemo to optimize filtering
    const filteredData = useMemo(() => {
        return data.filter((ele) =>
            (ele.doctor_name || "").toLowerCase().includes(search.toLowerCase()) ||
            (ele.doctor_hospital || "").toLowerCase().includes(search.toLowerCase()) ||
            (ele.doctor_speciality || "").toLowerCase().includes(search.toLowerCase())
        ).reverse();
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id);
    };

    return (
        <div className="container-fluid">
            {/* Header */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Doctor's Profile</h2>
                            </div>
                            <div className="col-6">
                                <button
                                    className="btn btn-primary btn-sm float-right btn-multiple-state"
                                    data-target="#doctor"
                                    data-toggle="collapse"
                                    type="button"
                                >
                                    <i className="far fa-plus"></i> Add Doctor
                                </button>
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

            {/* Doctor Components */}
            <DoctorCollapse
                department={department}
                hospital={hospital}
                setUpdated={setUpdated}
            />
            <DoctorEditCollapse
                data={data}
                doctor_id={id1}
                department={department}
                hospital={hospital}
                isUpdate={isUpdate}
                setUpdated={setUpdated}
            />
            <DoctorTable
                filteredData={filteredData}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
                hospital={hospital}
                company={company}
            />
        </div>
    );
}

export default MainDoctor;

