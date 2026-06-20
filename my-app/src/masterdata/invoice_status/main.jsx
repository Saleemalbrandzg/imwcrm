import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { invoiceStatusActions } from '../../store/invoice_statusSlice';
import InvoiceStatusCollapse from './addForm';
import InvoiceStatusEditCollapse from './editForm';
import InvoiceStatusTable from './table';

function MainInvoiceStatus({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.invoice_status);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/invoice_status");
            const { data } = response;
            dispatch(invoiceStatusActions.allInvoiceStatus(data)) // Corrected dispatch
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
                ele.invoice_status.toLowerCase().includes(search.toLowerCase()) ||
                ele.invoice_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result.sort((a, b) => a.invoice_status.localeCompare(b.invoice_status)));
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
                                <h2 className="p-2">Invoice Status</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#invoice_status" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Invoice Status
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
            <InvoiceStatusCollapse data={data} />
            <InvoiceStatusEditCollapse data={data} invoice_id={id1} />
            {/* Country Table */}
            <InvoiceStatusTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainInvoiceStatus;
