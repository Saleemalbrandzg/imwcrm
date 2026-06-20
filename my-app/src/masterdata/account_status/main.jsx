import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { accountActions } from '../../store/account_statusSlice';
import AccountCollapse from './addForm';
import AccountTable from './table';

function MainAccount({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.account_status);
    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");
    const accountType = ["ACTIVE", "INACTIVE"];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const accountResponse = await http.get("/account");
                dispatch(accountActions.allAccount(accountResponse.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.account_id.toLowerCase().includes(search.toLowerCase()) ||
                ele.account_name.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.account_name.localeCompare(b.account_name)));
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
                                <h2 className="p-2">Account Status</h2>
                            </div>
                            <div className="col-6">
                                {/* <button className="btn btn-primary btn-sm float-right" data-target="#account" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Account Status
                                </button> */}
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            {/* Row 2 */}
            {/* Country Collapse */}
            <AccountCollapse accountType={accountType} />
            {/* Country Table */}
            <AccountTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* <EditCountryCollapse data={data} country_id={id1} /> */}
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainAccount;
