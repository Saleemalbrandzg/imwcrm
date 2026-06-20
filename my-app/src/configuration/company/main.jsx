import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { companyActions } from "../../store/companySlice";
import CompanyCollapse from './addFrom';
import CompanyTable from './table';
import EditCompanyCollapse from './editFrom';

function MainCompany({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.company);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/company");
                dispatch(companyActions.allCompany(response.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) => {
                const stringFields = [
                    ele.company_id,
                    ele.company_name,
                    ele.company_address,
                    ele.company_website,
                    ele.company_contact
                ];

                const emails = ele.company_email?.map(emailObj => emailObj.email) || [];
                const mobiles = ele.company_mobile?.map(mobileObj => mobileObj.mobile) || [];
                const whatsapp = ele.company_whatsapp?.map(whatsappObj => whatsappObj.whatsapp) || [];

                const allFields = [
                    ...stringFields,
                    ...emails,
                    ...mobiles,
                    ...whatsapp,
                ];

                return allFields.some(field => {
                    if (field && typeof field === 'string') {
                        return field.toLowerCase().includes(search.toLowerCase());
                    }
                    return false;
                });
            });
            setFilteredData(result);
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
                                <h2 className="p-2">Company</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#company" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Company
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <CompanyCollapse />
            <EditCompanyCollapse data={data} company_id={id1} />
            <CompanyTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
    );
}
export default MainCompany;
