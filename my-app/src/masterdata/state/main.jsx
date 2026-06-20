import React, { useEffect, useState, useMemo, useCallback } from 'react';
import StateCollapse from './addForm';
import StateTable from './table';
import StateEditCollapse from './editForm';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { countryActions } from '../../store/countrySlice';

function MainSection({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.country);

    const [id1, setID] = useState("");
    const [country, setCountry] = useState([]);

    // Memoized fetch function to avoid unnecessary recreations
    const fetchData = useCallback(async () => {
        try {
            const stateResponse = await http.get("/state");
            const countryResponse = await http.get("/country");

            dispatch(countryActions.allCountry(stateResponse.data)); // Corrected dispatch
            setCountry(countryResponse.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [dispatch]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Memoize filteredData to avoid recalculating on every render
    const filteredData = useMemo(() => {
        if (!data) return [];
        return data.filter((ele) =>
            ele.country_name.toLowerCase().includes(search.toLowerCase()) ||
            ele.state_name.toLowerCase().includes(search.toLowerCase()) ||
            ele.state_id.toLowerCase().includes(search.toLowerCase())
        );
    }, [search, data]);

    // Memoize handleEdit to avoid unnecessary re-renders of child components
    const handleEdit = useCallback((id) => {
        setID(id);
    }, []);

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">States</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#states" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add State
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <StateCollapse country={country} />
            <StateEditCollapse data={data} state_id={id1} country={country} />
            <StateTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
    );
}

export default MainSection;
