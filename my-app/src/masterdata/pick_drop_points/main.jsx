import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { pickActions } from "../../store/pick_drop_points"
import PickCollapse from './addForm';
import PickTable from './table';
import PickEditCollpase from './editForm';

function MainPick({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.pick_drop_points);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/pick");
            const { data } = response;
            dispatch(pickActions.allPick(data)) // Corrected dispatch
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
                ele.points.toLowerCase().includes(search.toLowerCase()) ||
                ele.gps_location.toLowerCase().includes(search.toLowerCase()) ||
                ele.pickdrop_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.points.localeCompare(b.points)));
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
                                <h2 className="p-2">Pick Drop Points</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right" data-target="#pick" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Pick Drop Points
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            <PickCollapse data={data} />
            <PickEditCollpase data={data} pickdrop_id={id1} />
            <PickTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainPick;
