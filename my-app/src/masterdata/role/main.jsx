import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { roleActions } from "../../store/roleSlice"
import RoleCollapse from './addForm';
import RoleTable from './table';
import RoleEditCollapse from './editForm';

function MainRole({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.role);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/role");
            const { data } = response;
            dispatch(roleActions.allRole(data)) // Corrected dispatch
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
                ele.role_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.role_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.role_name.localeCompare(b.role_name)));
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
                                <h2 className="p-2">Role</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#role" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Role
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
            <RoleCollapse data={data} />
            <RoleEditCollapse data={data} role_id={id1} />
            {/* Country Table */}
            <RoleTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainRole;
