import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { accessActions } from '../../store/access_statusSlice';
import AccessCollapse from './addForm';
import AccessTable from './table';
import AccessEditCollapse from './editForm';

function MainAccess({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.access_status);

    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const accessType = ["ENABLED", "DISABLED"];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const accessResponse = await http.get("/access");
                dispatch(accessActions.allAccess(accessResponse.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.access_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.access_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.access_name.localeCompare(b.access_name)));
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
                                <h2 className="p-2">Access Status</h2>
                            </div>
                            <div className="col-6">
                                {/* <button className="btn btn-primary btn-sm float-right" data-target="#access" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Access Status
                                </button> */}
                            </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <AccessCollapse accessType={accessType} />
            <AccessTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* <AccessEditCollapse data={data} access_id={id1} accessType={accessType}/> */}
        </div>
        // </main>
    );
}
export default MainAccess;
