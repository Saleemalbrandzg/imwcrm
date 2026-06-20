import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { ageActions } from "../../store/ageSlice"
import AgeCollapse from './addForm';
import AgeTable from './table';
import AgeEditCollapse from './editForm';

function MainAge({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.age);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/age");
            const { data } = response;
            dispatch(ageActions.allAge(data)) // Corrected dispatch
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
                (String(ele.year_from) || '').includes(search) ||
                (String(ele.year_to) || '').includes(search) ||
                (String(ele.month_from) || '').includes(search) ||
                (String(ele.month_to) || '').includes(search) ||
                (String(ele.age_id)?.toLowerCase() || '').includes(search.toLowerCase())
            ).reverse();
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
                                <h2 className="p-2">Age</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#age" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Age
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
            <AgeCollapse data={data} />
            <AgeEditCollapse data={filteredData} age_id={id1} />
            {/* Country Table */}
            <AgeTable filteredData={filteredData} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainAge;
