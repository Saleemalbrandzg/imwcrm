import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { referredByActions } from '../../store/referredBySlice';
import ReferredByCollapse from './addForm';
import ReferredByTable from './table';
import ReferredByEditCollapse from './editForm';

function MainReferredBy({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.referredBy);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const [isDataUpdated, setUpdated] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/referredBy");
                dispatch(referredByActions.allReferredBy(response.data));
                setUpdated(false);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [isDataUpdated, dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.referred_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.referred_contact.toLowerCase().includes(search.toLowerCase()) ||
                ele.referred_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.referred_name.localeCompare(b.referred_name)));
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Referred By</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#referredBy" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Referred By
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <ReferredByCollapse setUpdated={setUpdated} />
            <ReferredByEditCollapse data={data} referred_id={id1} setUpdated={setUpdated} />
            <ReferredByTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} setUpdated={setUpdated} />
        </div>
    );
}
export default MainReferredBy;
