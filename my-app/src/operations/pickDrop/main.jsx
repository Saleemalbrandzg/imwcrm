import React, { useEffect, useState, useMemo } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { pickDropActions } from '../../store/pickDropSlice';
import PickDropCollapse from './addForm';
import PickDropTable from './table';
import PickDropEditCollapse from './editForm';
import { useLocation } from 'react-router-dom';

function MainPickDrop({ decoded }) {
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.pickdrop);

    const [id1, setID1] = useState("");
    const [hospital, setHospital] = useState([]);
    const [users, setUsers] = useState([]);
    const [company, setCompany] = useState([]);
    const [isUpdate, setUpdated] = useState(false);

    const fetchData = async (url, callback) => {
        try {
            const { data } = await http.get(url);
            callback(data);
        } catch (error) {
            console.error(`Error fetching data from ${url}:`, error);
        }
    };

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const userResponse = await http.get("/userData");
                setUsers(userResponse.data.userData);

                const patientResponse = await http.get("/pickdrop");
                let patientData = patientResponse.data;

                if (id) {
                    const match = patientData.find(patient => patient.unique_id === id);
                    patientData = match ? [match] : [];
                } else if (decoded.user_role === 'Medical Assistant') {
                    patientData = patientData.filter(patient =>
                        userResponse.data.userData.some(assignEntry =>
                            assignEntry.user_email === decoded.user_email &&
                            assignEntry.user_name === patient.assign_to
                        )
                    );
                } else if (!['Hospital Coordinator', 'Data Manager', 'Super Admin', 'Admin'].includes(decoded.user_role)) {
                    patientData = patientData.filter(patient => patient.assign_to !== '');
                }

                dispatch(pickDropActions.allPickDrop(patientData));

                const hospitalResponse = await http.get("/hospital");
                setHospital(hospitalResponse.data);

                const companyResponse = await http.get("/company");
                setCompany(companyResponse.data);

                setUpdated(false);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchAllData();
    }, [id, isUpdate, dispatch, decoded]);

    const filteredData = useMemo(() => {
        return data
            ? data.filter((ele) =>
                ["patient_name", "patient_department", "patient_country"].some(field =>
                    ele[field]?.toLowerCase().includes(search.toLowerCase())
                )
            ).reverse()
            : [];
    }, [search, data]);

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
                                <h2 className="p-2">Pick & Drop</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#pickdrop" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Pick & Drop
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <PickDropCollapse data={data} onHandleSubmit={handleUpdate} decoded={decoded} company={company} users={users} />
            <PickDropEditCollapse data1={data} unique_id={id1} onHandleSubmit={handleUpdate} setUpdated={setUpdated} />
            <PickDropTable filteredData={filteredData} search={search} setSearch={setSearch} setUpdated={setUpdated} onHanldeEdit={handleEdit} decoded={decoded} hospital={hospital} users={users} company={company} />
        </div>
    );
}

export default MainPickDrop;
