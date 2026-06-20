import React, { useState, useEffect } from 'react';
import http from "../services/httpService";
import DataTable from "react-data-table-component";
import FolderTree from './folderTree';

const FolderView = ({decoded}) => {
    const [search, setSearch] = useState("");
    const [patientList, setPatientList] = useState([]);  // Store original data
    const [filteredData, setFilteredData] = useState([]);  // Store filtered data
    const [patient_id, setPatientID] = useState("");
    const [patient_name, setPatientName] = useState("");
    const [patient_department, setPatientDept] = useState("");

     // Fetch patient data
     const fetchedData = async () => {
        try {
            const response = await http.get('/patient_list');
            const { data } = response;

            // Filter out patients who are assigned
            const filteredPatientList = data.patientlist.filter(patient => patient.assign_to !== "");

            let finalFilteredList = [];
            if (decoded.user_role === "Medical Assistant") {
                finalFilteredList = filteredPatientList.filter(patient =>
                    decoded.user_name === patient.assign_to
                );
            } else if (["Hospital Coordinator", "Data Manager", "Super Admin", "Admin"].includes(decoded.user_role)) {
                finalFilteredList = data.patientlist;
            }

            setPatientList(finalFilteredList); // Correct: Set final filtered list
            setFilteredData(finalFilteredList); // Correct: Set initial filtered data
        } catch (error) {
            console.error(`Error fetching data:`, error);
        }
    };

    useEffect(() => {
        fetchedData();
    }, []);

    // Filter data based on search input
    useEffect(() => {
        if (patientList) {
            const result = patientList.filter((ele) =>
                (ele.patient_name || "").toLowerCase().includes(search.toLowerCase()) ||
                (ele.patient_mobile || "").toLowerCase().includes(search.toLowerCase()) ||
                (ele.patient_id || "").toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result);
        }
    }, [search, patientList]);

    const handleFolder = (row) => {
        setPatientID(row.patient_id);
        setPatientName(row.patient_name);
        setPatientDept(row.patient_department);
    };

    const columns = [
        {
            name: "PRN",
            selector: row => row.patient_id,
            sortable: true,
        },
        {
            name: "Patient Name",
            selector: row => row.patient_name,
            sortable: true
        },
        {
            name: "Mobile",
            selector: row => row.patient_mobile,
            sortable: true
        },
        {
            name: "Action",
            cell: row => (
                <>
                    <a href="javascript:void(0);" onClick={() => handleFolder(row)} data-target="#folderStructure" data-toggle="collapse">
                        <i className="fal fa-folder-tree fa-2x"></i>
                    </a>
                </>
            )
        },
    ];

    const customStyles = {
        headRow: {
            style: {
                fontWeight: 'bold',
                backgroundImage: 'linear-gradient(to right, #009687 51%, #104099 100%)',
                color: 'white',
                minHeight: '43px',
                borderBottomWidth: '0px',
            },
        },
        headCells: {
            style: {
                '&:last-child': {
                    width: '200px !important',
                    maxWidth: '200px !important',
                    minWidth: '200px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                borderRight: '1px solid #e0e0e0',
                borderLeft: '1px solid #edeeee',
            },
        },
        cells: {
            style: {
                '&:last-child': {
                    width: '200px !important',
                    maxWidth: '200px !important',
                    minWidth: '200px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                borderRight: '1px solid #e0e0e0',
                borderLeft: '1px solid #edeeee',
            },
        },
        rows: {
            style: {
                '&:nth-of-type(odd)': {
                    backgroundColor: '#e8faf5',
                },
                '&:nth-of-type(even)': {
                    backgroundColor: '#006a693d',
                },
            },
        },
    };

    const [folderStructure, setFolderStructure] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFolderData = async () => {
            try {
                const response = await http.get('/folder-structure');  // Adjust the endpoint as needed

                console.log("response", response.data)

                // Filter the data to match patient_id, patient_name, and patient_department
                const filteredData = response.data.filter((ele) =>
                    ele.name.includes(patient_id) &&
                    ele.name.includes(patient_name) &&
                    ele.name.includes(patient_department)
                );

                setFolderStructure(filteredData);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching folder data:', error);
                setLoading(false);
            }
        };

        fetchFolderData();
    }, [patient_id, patient_name, patient_department]);


    // if (loading) {
    //     return <p>Loading folder structure...</p>;
    // }

    return (
        <>
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Folder Tree</h2>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                </div>

                <div className="col-12">
                    <div className="collapse" id="folderStructure">
                        <div className="row">
                            <div className="col-12">
                                <div className="card mb-4">
                                    <div className="card-body">
                                        <div className="row">
                                            <div className="col-12">
                                                <button type="button" className="close" aria-label="Close" data-target="#folderStructure" data-toggle="collapse" aria-expanded="true">
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                            </div>
                                            {/* <h2><i className="far fa-folder-open fa-1x mr-1"></i>Patient-Hospital-Files</h2> */}
                                            <div>
                                                {folderStructure ? <FolderTree nodes={folderStructure} /> : <p>No folders found.</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <DataTable
                                columns={columns}
                                data={filteredData}
                                pagination
                                fixedHeader
                                fixedHeaderScrollHeight='450px'
                                selectableRowsHighlight
                                highlightOnHover
                                subHeader
                                subHeaderComponent={
                                    <input
                                        type='text'
                                        className='form-control w-25'
                                        placeholder='Search...'
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />
                                }
                                customStyles={customStyles}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default FolderView;

