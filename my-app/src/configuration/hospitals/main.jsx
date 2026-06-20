import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { hospitalActions } from "../../store/hospitalSlice";
import HospitalCollapse from './addFrom';
import HospitalTable from './table';
import EditHospitalCollapse from './editFrom';

function MainHospital({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.hospital);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/hospital");
                dispatch(hospitalActions.allHospital(response.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) => {
                const stringFields = [
                    ele.hospital_id,
                    ele.hospital_name,
                    ele.hospital_address,
                    ele.hospital_website,
                    ele.hospital_contact
                ];

                const emails = ele.hospital_email?.map(emailObj => emailObj.email) || [];
                const mobiles = ele.hospital_mobile?.map(mobileObj => mobileObj.mobile) || [];

                const allFields = [
                    ...stringFields,
                    ...emails,
                    ...mobiles
                ];

                return allFields.some(field => {
                    if (field && typeof field === 'string') {
                        return field.toLowerCase().includes(search.toLowerCase());
                    }
                    return false;
                });
            }).reverse();
            setFilteredData(result.sort((a, b) => a.hospital_name.localeCompare(b.hospital_name)));
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    return (
        // <main>
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Hospital</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#hospital" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Hospital
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <HospitalCollapse />
            <EditHospitalCollapse data={data} hospital_id={id1} />
            <HospitalTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
        // </main>
    );
}
export default MainHospital;
