import React, { useEffect, useState, useMemo, useCallback } from 'react';
import CountryCollapse from './addForm';
import CountryTable from './table';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { countryActions } from '../../store/countrySlice';
import EditCountryCollapse from './editForm';

function Main({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.country);
    const [id1, setID1] = useState("");

    // Memoize fetchedData to prevent unnecessary function recreation
    const fetchedData = useCallback(async () => {
        try {
            const response = await http.get("/country");
            const { data } = response;
            dispatch(countryActions.allCountry(data)); // Corrected dispatch
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [dispatch]);

    useEffect(() => {
        fetchedData();
    }, [fetchedData]);

    // Memoize filteredData to avoid unnecessary recalculations
    const filteredData = useMemo(() => {
        if (data) {
            return data
                .filter((ele) =>
                    ele.country_name.toLowerCase().includes(search.toLowerCase()) ||
                    ele.country_code.toLowerCase().includes(search.toLowerCase()) ||
                    ele.country_id.toLowerCase().includes(search.toLowerCase())
                )
                .sort((a, b) => a.country_name.localeCompare(b.country_name))
                .reverse();
        }
        return [];
    }, [search, data]);

    // Memoize handleEdit to avoid unnecessary re-renders
    const handleEdit = useCallback((id) => {
        setID1(id);
    }, []);

    return (
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Country</h2>
                            </div>
                            <div className="col-6">
                                <button
                                    className="btn btn-primary btn-sm float-right btn-multiple-state"
                                    data-target="#country"
                                    data-toggle="collapse"
                                    type="button"
                                >
                                    <i className="far fa-plus"></i> Add Country
                                </button>
                            </div>
                        </div>
                    </div>
                    <img
                        src="src/assets/al-images/line.svg"
                        width="100%"
                        height="3px"
                        className="separator mb-3"
                    />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            <CountryCollapse data={data} />
            <EditCountryCollapse data={data} country_id={id1} />
            <CountryTable
                filteredData={filteredData}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
            />
        </div>
    );
}

export default Main;
