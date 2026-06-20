import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { invoiceYearRangeActions } from "../../store/invoiceYearRangeSlice";
import InvoiceYearRangeTable from './table';
import InvoiceYearRangeCollapse from './addForm';
import InvoiceYearRangeEditCollapse from './editForm';

function MainInvoiceYearRange({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.invoice_year_range);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    const fetchedData = async () => {
        try {
            const response = await http.get("/invoice_year_range");
            const { data } = response;
            dispatch(invoiceYearRangeActions.allInvoiceYearRange(data)) // Corrected dispatch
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
                // ele.invoice_end_year_range.toLowerCase().includes(search.toLowerCase()) ||
                ele.invoice_year_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result);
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
                                <h2 className="p-2">Invoice Year Range</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#invoice_year_range" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Invoice Year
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
            <InvoiceYearRangeCollapse data={data} />
            <InvoiceYearRangeEditCollapse data={data} invoice_year_id={id1} />
            {/* Country Table */}
            <InvoiceYearRangeTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
            {/* Row 2 Ends */}
        </div>
        // </main>
    );
}
export default MainInvoiceYearRange;
