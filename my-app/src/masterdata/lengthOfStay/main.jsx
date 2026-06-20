import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { lengthOfStayActions } from '../../store/lengthOfStaySlice';
import LengthOfStayCollapse from './addForm';
import LengthOfStayEditCollapse from './editForm';
import LengthOfStayTable from './table';

function MainLengthOfStay({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.lengthOfStay);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/lengthofstay");
            const { data } = response;
            dispatch(lengthOfStayActions.allLengthOfStay(data)) // Corrected dispatch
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
                ele.lengthOfStay.toLowerCase().includes(search.toLowerCase()) ||
                ele.id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.lengthOfStay.localeCompare(b.lengthOfStay)));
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
                                <h2 className="p-2">Length Of Stay</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#currency" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Length
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            <LengthOfStayCollapse data={data} />
            <LengthOfStayEditCollapse data={data} id={id1} />
            <LengthOfStayTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainLengthOfStay;
