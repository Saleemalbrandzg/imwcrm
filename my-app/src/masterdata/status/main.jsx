import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { statusActions } from "../../store/statusSlice"
import StatusCollapse from './addForm';
import StatusTable from './table';
import StatusEditCollpase from './editForm';

function MainStatus({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.status);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/status");
            const { data } = response;
            dispatch(statusActions.allStatus(data)) // Corrected dispatch
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchedData();
    }, []);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.status_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.hex_code.toLowerCase().includes(search.toLowerCase()) ||
                ele.status_id.toLowerCase().includes(search.toLowerCase())
            )
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID1(id);
    }

    return (
        // <main>
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Status</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#status" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Status
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            {/* Country Collapse */}
            <StatusCollapse data={data} />
            <StatusEditCollpase data={data} status_id={id1} />
            {/* Country Table */}
            <StatusTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainStatus;
