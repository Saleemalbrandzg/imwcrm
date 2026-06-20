import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { reCaptchaActions } from '../../store/reCaptcha';
import ReCaptchaByCollapse from './addForm';
import ReCaptchaByEditCollapse from './editForm';
import ReCaptchaByTable from './table';

function MainReCaptcha({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.reCaptcha);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const [isDataUpdated, setUpdated] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/reCaptcha");
                dispatch(reCaptchaActions.allreCaptcha(response.data));
                setUpdated(false);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [isDataUpdated, dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.secret_key.toLowerCase().includes(search.toLowerCase()) ||
                ele.site_key.toLowerCase().includes(search.toLowerCase()) ||
                ele.reCaptcha_id.toLowerCase().includes(search.toLowerCase())
            );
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
                                <h2 className="p-2">reCaptcha</h2>
                            </div>
                            {/* <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right" data-target="#reCaptcha" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add reCaptcha
                                </button>
                            </div> */}
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <ReCaptchaByCollapse setUpdated={setUpdated} />
            <ReCaptchaByEditCollapse data={data} reCaptcha_id={id1} setUpdated={setUpdated} />
            <ReCaptchaByTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} setUpdated={setUpdated} />
        </div>
    );
}
export default MainReCaptcha;
