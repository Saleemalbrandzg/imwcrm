import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { countryActions } from '../../store/countrySlice';

import CityCollapse from "./addForm";
import CityTable from './table';
import CityEditCollapse from './editForm';

function MainCity({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.country);

    const [id1, setID] = useState("");
    const [country, setCountry] = useState([]);
    const [state, setState] = useState([]);

    // Fetch data only once
    useEffect(() => {
        const fetchData = async () => {
            try {
                const stateResponse = await http.get("/state");
                const countryResponse = await http.get("/country");
                const cityResponse = await http.get("/city");

                dispatch(countryActions.allCountry(cityResponse.data)); // Corrected dispatch
                setCountry(countryResponse.data);
                setState(stateResponse.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    // Memoize the filtered data to avoid unnecessary recalculations
    const filteredData = useMemo(() => {
        if (!data) return [];
        return data
            .filter((ele) =>
                ele.country_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.state_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.city_id.toLowerCase().includes(search.toLowerCase()) ||
                ele.city_name.toLowerCase().includes(search.toLowerCase())
            )
            .reverse();
    }, [search, data]);

    // Memoize the handleEdit function to prevent re-creation on each render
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
                                <h2 className="p-2">City</h2>
                            </div>
                            <div className="col-6">
                                <button
                                    className="btn btn-primary btn-sm float-right btn-multiple-state"
                                    data-target="#states"
                                    data-toggle="collapse"
                                    type="button"
                                >
                                    <i className="far fa-plus"></i> Add City
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <CityCollapse country={country} state={state} />
            <CityEditCollapse data={data} city_id={id1} country={country} state={state} />
            <CityTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
    );
}

export default MainCity;
