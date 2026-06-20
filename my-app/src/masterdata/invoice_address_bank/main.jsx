import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { addressBankActions } from '../../store/invoice_address_bank';
import InvoiceAddressBankCollapse from './addForm';
import InvoiceAddressBankEditCollapse from './editForm';
import InvoiceAddressBankTable from './table';

function MainInvoiceAddressBank({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.invoice_address_bank);

    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const [currency, setCurrency] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/invoice_address_bank");
                const responseCurrency = await http.get("/currency");

                dispatch(addressBankActions.allAddressBank(response.data)) // Corrected dispatch
                setCurrency(responseCurrency.data)
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data
                .filter((ele) =>
                    (ele.tax_reg_adrress && ele.tax_reg_adrress.toLowerCase().includes(search.toLowerCase())) ||
                    (ele.invoice_reg_adrress && ele.invoice_reg_adrress.toLowerCase().includes(search.toLowerCase())) ||
                    (ele.bank_detail && ele.bank_detail.toLowerCase().includes(search.toLowerCase())) ||
                    (ele.service_invoice && ele.service_invoice.toLowerCase().includes(search.toLowerCase()))
                )
                .reverse();
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    return (
        // <main>
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Invoice Address & Bank</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#address_bank" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add New
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <InvoiceAddressBankCollapse currency={currency} />
            <InvoiceAddressBankEditCollapse data={data} invoice_address_bank_id={id1} currency={currency} />
            <InvoiceAddressBankTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
        // </main>
    );
}
export default MainInvoiceAddressBank;
