import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { savePDFDriveActions } from '../../store/savePDFDriveSlice';
import PDFDriveCollapse from './addForm';
import PDFDriveEditCollapse from './editForm';
import PDFDriveTable from './table';

function MainPDFDrive({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.savePDFDrive);
    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const [isDataUpdated, setUpdated] = useState(data);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/savePDFDrive");
                dispatch(savePDFDriveActions.allPDFDrive(response.data));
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
                ele.key_file.toLowerCase().includes(search.toLowerCase()) ||
                ele.folder_id.toLowerCase().includes(search.toLowerCase()) ||
                ele.pdfdrive_id.toLowerCase().includes(search.toLowerCase())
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
                                <h2 className="p-2">Google Drive</h2>
                            </div>
                            {/* <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right" data-target="#savePDFDrive" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add Google Drive
                                </button>
                            </div> */}
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <PDFDriveCollapse setUpdated={setUpdated} />
            <PDFDriveEditCollapse data={data} pdfdrive_id={id1} setUpdated={setUpdated} />
            <PDFDriveTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} setUpdated={setUpdated} />
        </div>
    );
}
export default MainPDFDrive;
