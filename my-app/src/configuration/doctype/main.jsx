import React, { useEffect, useState } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { doctypeActions } from "../../store/doctypeSlice";
import AddDocTypeFile from './addForm';
import DoctypeTable from './table';
import EditDoctype from './editForm';

const MainDoctype = ({ decoded }) => {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.doctype);

    const [filteredData, setFilteredData] = useState(data);
    const [id1, setID1] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await http.get("/doctype");
                dispatch(doctypeActions.allDoctype(response.data)) // Corrected dispatch
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                // ele.doctype_filesize.toLowerCase().includes(search.toLowerCase()) ||
                ele.doctype_filetype.toLowerCase().includes(search.toLowerCase())
            );
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID1(id);
    }

    return (
        <>
            <div className="container-fluid">
                {/* Row 1 */}
                <div className="row">
                    <div className="col-12">
                        <div className="d-inline">
                            <div className="row">
                                <div className="col-6">
                                    <h2 className="p-2">Doctype Settings</h2>
                                </div>
                                <div className="col-6">
                                    <button type="button" className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state" data-toggle="modal" data-target="#addFileTypeModal"><i className="fal fa-plus"></i> Add File</button>
                                </div>
                            </div>
                        </div>
                        <img src="al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                    </div>
                </div>
                {/* Row 1 Ends */}

                {/* Settings Row 2 */}
                <div className="row">
                    <div className="col-12 col-lg-12 mb-5">
                        <div className="card mb-4">
                            <div className="card-body">
                                <h2>File Types</h2>
                                <DoctypeTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />

                            </div>
                        </div>
                    </div>
                </div>
                {/* Settings Row 2 Ends */}
            </div>
            <AddDocTypeFile />
            <EditDoctype doctype_id={id1} data={data} />
        </>
    );
}

export default MainDoctype;
