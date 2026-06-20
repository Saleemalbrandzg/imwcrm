import React, { useEffect, useState, useCallback, useMemo } from 'react'; 
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { releaseActions } from "../../store/releaseSlice";
import ReleaseCollapse from './addForm';
import ReleaseEditCollpase from './editForm';
import ReleaseTable from './table';

function MainRelease({ decoded }) {
    const [search, setSearch] = useState("");
    const [id1, setID1] = useState("");
    
    const dispatch = useDispatch();
    const data = useSelector((store) => store.release);

    useEffect(() => {
        if (data.length === 0) {  // Fetch only if data is empty
            const fetchedData = async () => {
                try {
                    const response = await http.get("/release");
                    dispatch(releaseActions.allRelease(response.data));
                } catch (error) {
                    console.error("Error fetching data:", error);
                }
            };
            fetchedData();
        }
    }, [dispatch, data.length]);

    const filteredData = useMemo(() => {
        if (!search) return data;
        return data.filter((ele) =>
            ele.version.toLowerCase().includes(search.toLowerCase()) ||
            ele.dateOfRelease.toLowerCase().includes(search.toLowerCase()) ||
            ele.release_id.toLowerCase().includes(search.toLowerCase())
        );
    }, [search, data]);

    const handleEdit = useCallback((id) => {
        setID1(id);
    }, []);

    return (
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Release</h2>
                            </div>
                            <div className="col-6">
                                <button 
                                    className="btn btn-primary btn-sm float-right btn-multiple-state" 
                                    data-target="#status" 
                                    data-toggle="collapse" 
                                    type="button"
                                >
                                    <i className="far fa-plus"></i> Add Release
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            {/* Row 2 */}
            <ReleaseCollapse data={data} />
            <ReleaseEditCollpase data={data} release_id={id1} />
            <ReleaseTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
    );
}

export default MainRelease;
