import React, { useEffect, useState } from 'react';
import TemplateTable from './table';
import EmailSettings from './emailSetting';
import TestMail from './testMail';
import TemplateCollapse from './templateCollapse';
import { useDispatch, useSelector } from 'react-redux';
import { mailTemplateActions } from "../../store/mail_template";
import http from "../../services/httpService";

const MainEmailTemplate = () => {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.email);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await http.get("/mailtemplate");
                dispatch(mailTemplateActions.allMailTemplate(resp.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.mailtemplate_subject.toLowerCase().includes(search.toLowerCase()) ||
                ele.mailtemplate_date.toLowerCase().includes(search.toLowerCase()) ||
                ele.date_modified.toLowerCase().includes(search.toLowerCase())
            );
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    return (
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Email Template</h2>
                            </div>
                            <div className="col-6"> <span>&nbsp;</span> </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="Separator" />
                </div>
            </div>
            {/* Row 1 Ends*/}

            <div className="row">
                <div className="col-12">
                    <TemplateCollapse mailtemplate_id={id1} data={data} />
                </div>
            </div>

            {/* Row 2 */}
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <ul className="nav nav-tabs card-header-tabs ml-0" role="tablist">
                            <li className="nav-item">
                                <a className="nav-link active" id="smtp-tab" data-toggle="tab" href="#first" role="tab" aria-controls="first" aria-selected="true">Templates</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" id="api-tab" data-toggle="tab" href="#second" role="tab" aria-controls="second" aria-selected="false">Email Settings</a>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link" id="test-tab" data-toggle="tab" href="#third" role="tab" aria-controls="third" aria-selected="false">Test</a>
                            </li>
                        </ul>
                        <div className="card-body">
                            {/* Tab starts */}
                            <div className="tab-content">
                                {/* Templates tab */}
                                <div className="tab-pane show active" id="first" role="tabpanel" aria-labelledby="smtp-tab">
                                    <h5 className="mb-4">Templates</h5>
                                    <TemplateTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} />
                                </div>
                                {/* Templates tab ends */}

                                {/* Email Settings tab */}
                                <div className="tab-pane fade" id="second" role="tabpanel" aria-labelledby="api-tab">
                                    <EmailSettings />
                                </div>
                                {/* Email Settings tab ends */}

                                {/* api tab */}
                                <div className="tab-pane fade" id="third" role="tabpanel" aria-labelledby="test-tab">
                                    <TestMail />
                                </div>
                                {/* api tab ends */}
                            </div>
                            {/* Tab Ends */}
                        </div>
                    </div>
                </div>
            </div>
            {/* Row 2 Ends */}
        </div>
    );
};
export default MainEmailTemplate;