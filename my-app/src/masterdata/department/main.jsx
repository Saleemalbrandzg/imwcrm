import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';

import DepartmentCollapse from "./addForm";
import { departActions } from '../../store/departmentSlice';
import DepartmentTable from './table';
import DepartmentEditCollapse from './editForm';

function MainDepartment({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.department);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/department");
            const { data } = response;
            dispatch(departActions.allDepartment(data)) // Corrected dispatch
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
                ele.department_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.department_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.department_name.localeCompare(b.department_name)));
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
                                <h2 className="p-2">Department</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#department" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Department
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
            <DepartmentCollapse data={data} />
            <DepartmentEditCollapse data={data} department_id={id1} />
            {/* Country Table */}
            <DepartmentTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainDepartment;
