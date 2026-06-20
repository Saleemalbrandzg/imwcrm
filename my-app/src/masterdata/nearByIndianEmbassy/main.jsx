import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { embassyActions } from '../../store/nearByIndianEmbassySlice';
import EmbassyCollapse from './addForm';
import EmbassyTable from './table';
import EmbassyEditCollapse from './editForm';

function MainEmbassy({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.NearByIndianEmbassy);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");
    const [country, setCountry] = useState([]);

    const fetchedData = async () => {
        try {
            const response = await http.get("/embassy");
            const responseCountry = await http.get("/country");
            const { data } = response;
            setCountry(responseCountry.data);
            dispatch(embassyActions.allEmbassy(data)) // Corrected dispatch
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
                ele.country.toLowerCase().includes(search.toLowerCase()) ||
                ele.embassy.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.country.localeCompare(b.country)));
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
                                <h2 className="p-2">Near By Indian Embassy</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#currency" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Embassy
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            <EmbassyCollapse data={data} countries={country} />
            <EmbassyEditCollapse data={data} id={id1} countries={country} />
            <EmbassyTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainEmbassy;
