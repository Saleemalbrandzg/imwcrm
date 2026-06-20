import React, { useEffect, useMemo, useState } from "react";
import http from "../../services/httpService";
import { useDispatch, useSelector } from "react-redux";
import { invitationActions } from "../../store/invitationSlice";
import InvitationTable from "./table";
import InvitationEditCollapse from "./editForm";
import InvitationCollapse from "./addForm";
import { useLocation } from "react-router-dom";

function MainInvitation({ decoded }) {
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state 
    const [search, setSearch] = useState("");
    const [id1, setID1] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.invitation);

    const [relation, setRelation] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [doctor, setDoctor] = useState([]);
    const [company, setCompany] = useState([]);
    const [lengthOfStay, setLengthOfStay] = useState([]);
    const [embassyNearIndia, setNearbyIndianEmbassy] = useState([]);
    const [updateData, setUpdate] = useState(false);
    const invitation = ["Patient & Attendant", "Patient", "Attendant"];

    const fetchData = async () => {
        try {
            const [userDataRes, patientDataRes, relationRes, hospitalRes, doctorRes, companyRes, lengthRes, embRes] = await Promise.all([
                http.get("/userData"),
                http.get("/invitation"),
                http.get("/relation"),
                http.get("/hospital"),
                http.get("/doctor_profile"),
                http.get("/company"),
                http.get("/lengthofstay"),
                http.get("/embassy"),
            ]);
    
            const userData = userDataRes.data;
            const patientData = patientDataRes.data;
    
            let finalFilteredList = [];
    
            if (id) {
                const match = patientData.find((patient) => patient.unique_id === id);
                if (match) {
                    finalFilteredList = [match]; // Return a single-match array
                }
            } else {
                finalFilteredList = patientData;
    
                if (decoded.user_role === "Medical Assistant") {
                    finalFilteredList = patientData.filter((patient) =>
                        userData.userData.some(
                            (assignEntry) =>
                                assignEntry.user_email === decoded.user_email &&
                                assignEntry.user_name === patient.assign_to
                        )
                    );
                }
            }
    
            dispatch(invitationActions.allInvitation(finalFilteredList));
            setRelation(relationRes.data);
            setHospital(hospitalRes.data);
            setDoctor(doctorRes.data);
            setCompany(companyRes.data);
            setLengthOfStay(lengthRes.data);
            setNearbyIndianEmbassy(embRes.data);
            setUpdate(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    
    useEffect(() => {
        fetchData();
    }, [id, updateData, dispatch]);

    const filteredData = useMemo(
        () =>
            data
                ?.filter(
                    (ele) =>
                        (ele.patient_name &&
                            ele.patient_name.toLowerCase().includes(search.toLowerCase())) ||
                        (ele.patient_department &&
                            ele.patient_department.toLowerCase().includes(search.toLowerCase())) ||
                        (ele.patient_country &&
                            ele.patient_country.toLowerCase().includes(search.toLowerCase()))
                )
                .reverse(),
        [search, data]
    );

    const handleEdit = (id) => {
        setID1(id);
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Oops", ex.response?.data?.message || "Something went wrong", "error");
        }
    };

    const handleUpdate = (data) => {
        putData(`/patientIndividual/${data.unique_id}`, data);
    };

    return (
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Invitation</h2>
                            </div>
                            <div className="col-6">
                                <button
                                    className="btn btn-primary btn-sm float-right btn-multiple-state"
                                    data-target="#invitation"
                                    data-toggle="collapse"
                                    type="button"
                                >
                                    <i className="far fa-plus"></i> Add Invitation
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
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            <InvitationCollapse
                invitation={invitation}
                data={data}
                onHandleSubmit={handleUpdate}
                relation={relation}
                doctor={doctor}
                decoded={decoded}
                company={company}
                embassyNearIndia={embassyNearIndia}
                lengthOfStay={lengthOfStay}
                setUpdate={setUpdate}
            />
            <InvitationEditCollapse
                invitation={invitation}
                data1={data}
                unique_id={id1}
                onHandleSubmit={handleUpdate}
                doctor={doctor}
                relation={relation}
                embassyNearIndia={embassyNearIndia}
                lengthOfStay={lengthOfStay}
                setUpdate={setUpdate}
            />
            <InvitationTable
                filteredData={filteredData}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
                hospital={hospital}
                company={company}
                setUpdate={setUpdate}
            />
            {/* Row 2 Ends */}
        </div>
    );
}

export default MainInvitation;
