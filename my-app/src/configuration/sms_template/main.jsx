import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { smsActions } from "../../store/sms_template";
import http from "../../services/httpService";
import SMSSetting from './smsSetting';
import SMSTable from './table';
import SMSCollapse from './editCollapse';
import SMSTest from './testSMS';

const MainSMSConfig = () => {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.sms);
    const [id1, setID] = useState("")
    const [smsSetting, setSmsSetting] = useState([])
    const [filteredData, setFilteredData] = useState(data);
    const [sms_mobile, setSMSMobile] = useState("");
    const [sms_paragraph, setSMSParagraph] = useState("");
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    useEffect(() => {
        const fetchData = async () => {
            try {
                const resp = await http.get("/smstemplate");
                const resp1 = await http.get("/smssetting");
                dispatch(smsActions.allSMS(resp.data)) // Corrected dispatch
                setSmsSetting(resp1.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.smstemplate_subject.toLowerCase().includes(search.toLowerCase()) ||
                ele.smstemplate_date.toLowerCase().includes(search.toLowerCase()) ||
                ele.date_modified.toLowerCase().includes(search.toLowerCase())
            );
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    // Updated handleChange function
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Update state based on input field names
        if (name === "sms_mobile") {
            setSMSMobile(value);
        } else if (name === "sms_paragraph") {
            setSMSParagraph(value);
        }
    };

    // handleSubmit function to send SMS
    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent the default form submission

        setLoading(true); // Set loading state to true

        try {
            // API call to send SMS
            const response = await http.post("/sms_test", {
                mobile: sms_mobile,
                message: sms_paragraph,
            });
            if (response.status === 200) {
                // swal("Good job!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                setSMSMobile(""); // Clear mobile input
                setSMSParagraph(""); // Clear message input

            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }

        } catch (error) {
            // swal("Oops", "Please Enter Mobile Number", "error"); // Set error message
            setAlert({ visible: true, message: "Please Enter Mobile Number", type: "error" });
        } finally {
            setLoading(false); // Reset loading state
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">SMS Config</h2>
                            </div>
                            <div className="col-6"> <span>&nbsp;</span> </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <div className="row">
                <SMSSetting smsSetting={smsSetting} />
                <div className="col-12">
                    {/* Tab starts */}
                    <div className="tab-content">
                        {/* Templates tab */}
                        <div className="tab-pane show active" id="first" role="tabpanel" aria-labelledby="smtp-tab">
                            <SMSCollapse smstemplate_id={id1} data={data} />
                        </div>
                        {/* Templates tab ends */}
                    </div>
                </div>
                <SMSTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} />
                <SMSTest
                    sms_mobile={sms_mobile}
                    sms_paragraph={sms_paragraph}
                    handleChange={handleChange}
                    handleSubmit={handleSubmit}
                    loading={loading}
                    alert={alert}
                />
            </div>
        </div>
    );
}
export default MainSMSConfig;