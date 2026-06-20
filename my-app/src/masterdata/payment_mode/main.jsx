import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { paymentModeActions } from '../../store/paymentModeSlice';
import PaymentModeCollapse from './addForm';
import PaymentModeEditCollapse from './editForm';
import PaymentModeTable from './table';

function MainPaymentMode({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.payment_mode);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/payment_mode");
            const { data } = response;
            dispatch(paymentModeActions.allPaymentMode(data)) // Corrected dispatch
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
                ele.paymentmode_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.paymentmode_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.paymentmode_name.localeCompare(b.paymentmode_name)));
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
                                <h2 className="p-2">Payment Mode</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#payment_mode" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Payment Mode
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
            <PaymentModeCollapse data={data} />
            <PaymentModeEditCollapse data={data} paymentmode_id={id1} />
            {/* Country Table */}
            <PaymentModeTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainPaymentMode;
