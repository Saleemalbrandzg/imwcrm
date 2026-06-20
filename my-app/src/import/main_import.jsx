import React, { useEffect, useState } from 'react';
import http from "../services/httpService";
import ImportFile from './import-file';
import { useDispatch, useSelector } from 'react-redux';
import { itemsActions } from '../store/importSlice';
import { particularFileDataSliceActions } from '../store/particularFileDataSlice';
import FileData from './fileArray';
import DataTable from "react-data-table-component"

function ImportTable({ decoded }) {
    const [search, setSearch] = useState("");
    const [badge, setBadge] = useState("");
    const [status, setStatus] = useState("");
    const [filename, setFilename] = useState("");
    const [ids, setId] = useState("");
    const [index1, setIndex] = useState("");
    const [isDataUpdated, setIsDataUpdated] = useState(false);
    const [submissionCount, setSubmissionCount] = useState(false); // New state to track submissions
    const [loading, setLoading] = useState(false);
    const [loading1, setLoading1] = useState(false);
    const [loading2, setLoading2] = useState(false);
    const [company, setCompany] = useState([]);
    const item = useSelector((store) => store.items);
    const particularFile = useSelector((store) => store.particularFile);
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
    const [isSubmitting, setIsSubmitting] = useState(false); // NEW state

    const dispatch = useDispatch();
    const [filteredData, setFilteredData] = useState(item);
    const [activeTab, setActiveTab] = useState('datatable'); // State for active tab

    const yearDropdown = [];
    for (let i = 1; i <= 100; i++) {
        yearDropdown.push(i.toString());
    }
    const monthDropdown = [];
    for (let i = 0; i <= 11; i++) {
        monthDropdown.push(i.toString());
    }

    const particularFileData = async (id, filename) => {
        try {
            // const response = await http.get(`/import_patient/${id}`);
            // const { data } = response;
            setFilename(filename)
            setId(id)
            setActiveTab('filedata'); // Switch to FileData tab when an item is clicked
            // dispatch(particularFileDataSliceActions.addparticularFileDataSliceItems(data.fileElements));
        } catch (error) {
            console.error("Error file items:", error);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            if (ids) { // Add a check to ensure 'ids' is not empty
                try {
                    const response = await http.get(`/import_patient/${ids}`);
                    const { data } = response;
                    dispatch(particularFileDataSliceActions.addparticularFileDataSliceItems(data.fileElements)) // Corrected dispatch
                    setSubmissionCount(false);
                    setIsDataUpdated(false);
                } catch (error) {
                    console.error("Error fetching data:", error);
                }
            }
        };

        fetchData();
    }, [ids, filename, dispatch, index1, submissionCount, isDataUpdated]);


    const onEdit = (index) => {
        setIndex(index);
    }

    const columns = [
        {
            name: "Filename",
            selector: row => row.file_name,
            sortable: true,
        },
        {
            name: "Date Created",
            selector: row => {
                const dateTime = new Date(row.date);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                return (
                    <>
                        <div>{formattedDate}</div>
                    </>
                );
            },
            sortable: true
        },
        {
            name: "Time Created",
            selector: row => {
                const dateTime = new Date(row.date);
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <>
                        <div>{formattedTime}</div>
                    </>
                );
            },
            sortable: true
        },
        {
            name: "Total",
            selector: row => row.total_count,
            sortable: true
        },
        {
            name: "Duplicate",
            selector: row => row.duplicate_count,
            sortable: true
        },
        {
            name: "Action",
            cell: row => (
                <a href="#imports" data-target="#imports" data-toggle="collapse" className="btn btn-view btn-xs" onClick={() => particularFileData(row.id, row.file_name)}><i className="fad fa-eye"></i></a>
            )
        },
    ]

    // Define fetchData function
    const fetchData = async () => {
        try {
            const response = await http.get("/users");
            const { data } = response;
            setFilteredData(data);
            dispatch(itemsActions.addInitialItems(data));
            setIsDataUpdated(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    const fetchData1 = async () => {
        try {
            const response = await http.get("/company");
            const { data } = response;
            setCompany(data);
            setIsDataUpdated(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    useEffect(() => {
        fetchData(); // Call fetchData when component mounts
        fetchData1();
    }, [isDataUpdated, dispatch]);

    useEffect(() => {
        const result = item.filter((ele) => {
            // Ensure each field is a string before calling toLowerCase
            const fileName = (ele.file_name || '').toLowerCase();
            const date = (ele.date || '').toLowerCase();
            const totalCount = (ele.total_count || '').toString().toLowerCase();
            const duplicateCount = (ele.duplicate_count || '').toString().toLowerCase();

            // Perform the filtering based on the search input
            return fileName.includes(search.toLowerCase()) ||
                date.includes(search.toLowerCase()) ||
                totalCount.includes(search.toLowerCase()) ||
                duplicateCount.includes(search.toLowerCase());
        });
        setFilteredData(result);
    }, [search, item]);

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj);
            const { data } = response;
            if (response.status === 200) {
                setBadge(data.message);
                fetchData(); // Call fetchData here
                setStatus('success');
                setIsDataUpdated(true);
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                setBadge(error.response.data);
                setStatus('error');
            }
            console.error("Error posting data:", error);
        } finally {
            setLoading(false);
            setIsSubmitting(false);
        }
    };

    const postData1 = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        } finally {
            setLoading1(false);
        }
    }

    const handleSubmit = (formData) => {
        postData("/importUser", formData);
    };
    const handleClearStatus = () => {
        setStatus(""); // Reset the status
        setBadge("");  // Clear the badge message
    };

    const handleUniqueData = (row) => {
        postData1("/patientList", row);
    }

    // Effect to automatically close the collapse element
    useEffect(() => {
        if (particularFile.length === 0) {
            // Close the collapse element using JavaScript
            const collapseElement = document.querySelector('#imports');
            if (collapseElement && collapseElement.classList.contains('show')) {
                // Trigger collapse behavior
                const closeButton = document.querySelector('[data-target="#imports"]');
                if (closeButton) {
                    closeButton.click();
                }
            }
        }
    }, [particularFile]);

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
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                borderRight: '1px solid #e0e0e0', // Right border color
                borderLeft: '1px solid #edeeee', // Left border color
            },
        },
        cells: {
            style: {
                '&:last-child': {
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                borderRight: '1px solid #e0e0e0', // Right border color
                borderLeft: '1px solid #edeeee', // Left border color
            },
        },
        rows: {
            style: {
                '&:nth-of-type(odd)': {
                    backgroundColor: '#e8faf5', // Odd row background color
                },
                '&:nth-of-type(even)': {
                    backgroundColor: '#006a693d', // Even row background color
                },
            },
        },
    };

    return (
        <div className="container-fluid">
            <ImportFile onHandleSubmit={handleSubmit} badge={badge} status={status} onClearStatus={handleClearStatus} loading={loading} setLoading={setLoading} company={company} isSubmitting={isSubmitting} setIsSubmitting={setIsSubmitting} />

            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <ul className="nav nav-tabs card-header-tabs ml-0" role="tablist">
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeTab === 'datatable' ? 'active' : ''}`}
                                    id="all"
                                    data-toggle="tab"
                                    href="#first"
                                    role="tab"
                                    onClick={() => setActiveTab('datatable')}
                                >
                                    Imported File
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeTab === 'filedata' ? 'active' : ''}`}
                                    id="viewer"
                                    data-toggle="tab"
                                    href="#second"
                                    role="tab"
                                    onClick={() => setActiveTab('filedata')}
                                >
                                    Imported Data
                                </a>
                            </li>
                        </ul>
                        <div className="tab-content">
                            <div className="row">
                                <div className="col-12">
                                    <div className="card-body">
                                        <div className={`tab-pane ${activeTab === 'datatable' ? 'show active' : ''}`} id="first" role="tabpanel">
                                            {activeTab === 'datatable' && (
                                                <>
                                                    {/* <h5 className="card-title">List of Import_File</h5>
                                                    <hr /> */}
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
                                                </>
                                            )}
                                        </div>
                                        <div className={`tab-pane ${activeTab === 'filedata' ? 'show active' : ''}`} id="second" role="tabpanel">
                                            {activeTab === 'filedata' && (
                                                <FileData
                                                    filename={<><strong>File Name : </strong>{filename}</>}
                                                    id={ids}
                                                    particularFile={particularFile}
                                                    onEdit={onEdit}
                                                    decoded={decoded}
                                                    handleUniqueData={handleUniqueData}
                                                    setIsDataUpdated={setIsDataUpdated}
                                                    setSubmissionCount={setSubmissionCount}
                                                    submissionCount={submissionCount}
                                                    loading1={loading1}
                                                    setLoading1={setLoading1}
                                                    loading2={loading2}
                                                    setLoading2={setLoading2}
                                                    yearDropdown={yearDropdown}
                                                    monthDropdown={monthDropdown}
                                                    alert={alert}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ImportTable;
