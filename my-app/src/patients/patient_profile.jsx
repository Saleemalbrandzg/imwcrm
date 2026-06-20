import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import http from "../../src/services/httpService"
import Select from 'react-select';
import DataTable from 'react-data-table-component';
import pdfIcon from '/src/assets/pdfImg/pdfIcon.png';
import imgIcon from '/src/assets/pdfImg/imgIcon.png';

const PatientProfile = () => {
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state    
    const [data, setData] = useState([]);
    const [asst, setAsst] = useState([]);
    const [selectedAssignTo, setSelectedAssignTo] = useState(""); // State to store selected assign_to value
    const [assistantComment, setAssistantComment] = useState([]);
    const [assistantComment1, setAssistantComment1] = useState([]);
    const navigate = useNavigate();

    const [search, setSearch] = useState('');

    // pdf handling starts*********************
    const isPdf = (type) => {
        return type === 'application/pdf';
    };

    const getFileName = (filename) => {
        if (!filename) return 'Unnamed file';
        return filename;
    }
    // pdf handling ends*********************

    const handleEdit = (unique_id) => {
        navigate('/edit_patient', { state: { id: unique_id } });
    };

    const fetchedData = async () => {
        try {
            const response = await http.get("/patient_list");
            const { data } = response;
            setData(data.patientlist)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData1 = async () => {
        try {
            const response = await http.get("/userData");
            const { data } = response;
            setAsst(data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchedData();
        fetchedData1();
    }, []);
    // Avoid accessing data array when it's empty
    const findIndex = data.length > 0 && data.findIndex((ele) => ele.unique_id === id);

    // Check if index is valid before accessing patient data
    const patient = findIndex !== -1 && data[findIndex];

    useEffect(() => {
        if (patient) {
            setAssistantComment(patient.assistant_comment || []);
            setAssistantComment1(patient.assigned_history || []);
        }
    }, [patient]);

    // Check if patient is valid before accessing its properties
    let formattedDate = null;
    let formattedDate1 = null;

    if (patient) {
        const dateTime = new Date(patient.fromDate);
        formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;

        const dateTime1 = new Date(patient.toDate);
        formattedDate1 = `${dateTime1.getDate()}-${dateTime1.toLocaleString('default', { month: 'short' })}-${dateTime1.getFullYear()}`;
    }

    // Assign_to Select...
    const handleAssignSelect = (selectedOption) => {
        setSelectedAssignTo(selectedOption.value);
    };

    // Check if assign and assign.userData are defined before filtering
    const assignOptions = asst && asst.userData
        ? asst.userData
            .filter((ele) => ele.user_role === 'Medical Assistant')
            .sort((a, b) => a.user_name.localeCompare(b.user_name))
            .map((ele) => ({
                label: ele.user_name,
                value: ele.user_name
            }))
        : [];

    //****************************************************************************************************************************************** */
    let docPassportUrl = null;
    let docVisaUrl = null;
    let docUploadUrl = null;

    // Check if userPreview is available and index exists
    // if (patient && patient.patient_passport_photo) {
    //     // Get the current base URL
    //     const baseUrl = window.location.origin;
    //     // Construct the dynamic profile picture URL
    //     docPassportUrl = `${baseUrl}/${patient.patient_passport_photo}`;
    // }
    if (patient && Array.isArray(patient.patient_passport_photo) && patient.patient_passport_photo.length > 0) {
        // Get the current base URL
        const baseUrl = window.location.origin;
        // Construct the dynamic profile picture URL
        docPassportUrl = patient.patient_passport_photo.map((ele) => `${baseUrl}/${ele}`);
    }
    // Check if userPreview is available and index exists
    // if (patient && patient.patient_visa_photo) {
    //     // Get the current base URL
    //     const baseUrl = window.location.origin;
    //     // Construct the dynamic profile picture URL
    //     docVisaUrl = `${baseUrl}/${patient.patient_visa_photo}`;
    // }
    if (patient && Array.isArray(patient.patient_visa_photo) && patient.patient_visa_photo.length > 0) {
        // Get the current base URL
        const baseUrl = window.location.origin;
        // Construct the dynamic profile picture URL
        docVisaUrl = patient.patient_visa_photo.map((ele) => `${baseUrl}/${ele}`);
    }
    // Check if userPreview is available and index exists

    if (patient && Array.isArray(patient.patient_upload_photo)) {
        docUploadUrl = patient.patient_upload_photo
            .filter(item => item && item.url && item.type) // filter out invalid entries
            .map(item => ({
                url: item.url.includes("/d/") ? `https://drive.google.com/uc?export=view&id=${item.url.match(/\/d\/(.+?)(\/|$)/)?.[1]}` : item.url,
                type: item.type,
                filename: item.filename || 'Unnamed file'
            }));
    }

    //******************************************************************************************************************************************* */

    //******************************Table Starts */
    const formatDOBDate = (date) => {
        const dateTime = new Date(date);
        const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
        return formattedDate;
    };
    
    const columns = [
        {
            name: "S.No.",
            selector: (row, index) => index + 1,
            sortable: true,
            wrap: true,
            width: '100px',
            center: true,
        },
        {
            name: "Patient Status",
            selector: row => row.status,
            sortable: true,
            wrap: true,
            width: '150px',
            center: true,
        },
        {
            name: "Assistant Comment",
            selector: row => row.asstComment,
            sortable: true,
            wrap: true
        },
        {
            name: "Patient Health Condition",
            selector: row => row.patientHealth,
            sortable: true,
            wrap: true
        },
        {
            name: "Commented By",
            selector: row => row.commentedBy,
            sortable: true,
            wrap: true,
            width: '150px',
            center: true,
        },
        {
            name: "Date & Time Created",
            selector: row => {
                const dateTime = new Date(row.commentDate);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <>
                        <div>{formattedDate}</div>
                        <div>{formattedTime}</div>
                    </>
                );
            },
            sortable: true,
            wrap: true,
            width: '150px',
            center: true,
        },
        {
            name: "Patient Status Date & Time",
            selector: row => {
                const dateTime = new Date(row.statusDate);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <>
                        <div>{formattedDate}</div>
                        {/* <div>{formattedTime}</div> */}
                    </>
                );
            },
            sortable: true,
            wrap: true,
            width: '150px',
            center: true,
        },
    ];
    const columns1 = [
        {
            name: "S.No.",
            selector: (row, index) => index + 1,
            sortable: true
        },
        {
            name: "Assigned By",
            selector: row => row.commentedBy,
            sortable: true
        },
        {
            name: "From",
            selector: row => {
                const dateTime = new Date(row.from);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <>
                        <div>{formattedDate}</div>
                        <div>{formattedTime}</div>
                    </>
                );
            },
            sortable: true
        },
        {
            name: "Assigned To",
            selector: row => row.assignedTo,
            sortable: true
        },
        {
            name: "Assigned At",
            selector: row => {
                const dateTime = new Date(row.to);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <>
                        <div>{formattedDate}</div>
                        <div>{formattedTime}</div>
                    </>
                );
            },
            sortable: true
        },
    ];

    const filteredComments = assistantComment.filter(
        item =>
            item.status?.toLowerCase().includes(search.toLowerCase()) ||
            item.asstComment?.toLowerCase().includes(search.toLowerCase()) ||
            item.patientHealth?.toLowerCase().includes(search.toLowerCase()) ||
            item.commentedBy?.toLowerCase().includes(search.toLowerCase())
    );

    const filteredComments1 = assistantComment1.filter(
        item =>
            item.commentedBy?.toLowerCase().includes(search.toLowerCase())
    );

    const customStyles3 = {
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
                    width: '350px !important',
                    maxWidth: '350px !important',
                    minWidth: '350px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(1)': {
                    width: '100px !important',
                    maxWidth: '100px !important',
                    minWidth: '100px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(3)': {
                    width: '350px !important',
                    maxWidth: '350px !important',
                    minWidth: '350px !important',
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
                    width: '350px !important',
                    maxWidth: '350px !important',
                    minWidth: '350px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(1)': {
                    width: '100px !important',
                    maxWidth: '100px !important',
                    minWidth: '100px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(3)': {
                    width: '350px !important',
                    maxWidth: '350px !important',
                    minWidth: '350px !important',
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
                borderRight: '1px solid #e0e0e0',
                borderLeft: '1px solid #edeeee',
                textAlign: 'center',
                justifyContent: 'center',
            },
        },
        cells: {
            style: {
                borderRight: '1px solid #e0e0e0',
                borderLeft: '1px solid #edeeee',
                textAlign: 'center',
                justifyContent: 'center',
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
    //***********************Table Ends */
    return (
        <>
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="d-inline">
                            <div className="row">
                                <div className="col-6">
                                    <h2 className="p-2">Patient Profile</h2>
                                </div>
                                <div className="col-6">
                                    <a href="javascript:void(0);" className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state" onClick={() => handleEdit(id)}>
                                        <i className="far fa-user-edit mr-1"></i>
                                        Edit Patient
                                    </a>
                                </div>
                            </div>
                        </div>
                        <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                    </div>
                </div>
                <div className="row" id="printableTable">
                    <div className="col-12">
                        <div className="card mb-4">
                            <div className="card-body">
                                {/* Personal Profile */}
                                <h5 className="py-0 d-inline-block">Personal Profile</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#p-profile" aria-expanded="false" aria-controls="p-profile">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />

                                <div id="p-profile" className="collapse">
                                    {patient && (
                                        <>
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="fas fa-id-card mr-1"></i> PRN:</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_id}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="fas fa-id-card mr-1"></i> Patient Name</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_name}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="far fa-phone-square-alt mr-1"></i> Patient Mobile</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_mobile}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="icon-Gender-B mr-1"></i> Relation</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.relation}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="far fa-user-headset mr-1"></i> Height</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_height} cm</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="far fa-user-headset mr-1"></i> Weight</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_weight} kg</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="icon-Gender-B mr-1"></i> Gender</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_gender}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="icon-Age-B mr-1"></i> Age</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0">
                                                        {patient.patient_age ? patient.patient_age : '0'}.
                                                        {patient.patient_month ? patient.patient_month : '0'} year
                                                    </p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="icon-Calendar-B mr-1"></i> D.O.B</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0">{patient.patient_dob ? formatDOBDate(patient.patient_dob) : null}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="far fa-globe-americas mr-1"></i> Country</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_country}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="far fa-hospital-symbol mr-1"></i> Department</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_department}</p>
                                                </div>
                                            </div>
                                            <hr />
                                        </>
                                    )}
                                </div>
                                {/* Contact Details */}
                                <h5 className="py-0 d-inline-block">Contact Details</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#c-details" aria-expanded="false" aria-controls="c-details">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="c-details" className="collapse">
                                    {patient && (
                                        <>
                                            <div className="row">
                                                <div className="col-sm-5 col-12">
                                                    <p className="mb-0"><i className="fas fa-id-card mr-1"></i> Contact Person Name</p>
                                                </div>
                                                <div className="col-sm-7 col-12">
                                                    <p className=" mb-0">{patient.contact_person_name}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5 col-12">
                                                    <p className="mb-0"><i className="fad fa-phone-square-alt mr-1"></i> Contact Person Mobile</p>
                                                </div>
                                                <div className="col-sm-7 col-12">
                                                    <p className=" mb-0">{patient.contact_person_mobile}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="fad fa-envelope mr-1"></i> Email:</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0">{patient.patient_email}</p>
                                                </div>
                                            </div>
                                            <hr />
                                            <div className="row">
                                                <div className="col-sm-5">
                                                    <p className="mb-0"><i className="icon-Home-B mr-1"></i> Complete Address</p>
                                                </div>
                                                <div className="col-sm-7">
                                                    <p className=" mb-0"> {patient.patient_address}</p>
                                                </div>
                                            </div>
                                            <hr />
                                        </>
                                    )}
                                </div>
                                {/* Video Link */}
                                <h5 className="py-0 d-inline-block">Video Link</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#video-details" aria-expanded="false" aria-controls="c-details">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="video-details" className="collapse">
                                    {patient && (
                                        <>
                                            <div className="row">
                                                <div className="col-sm-5 col-12">
                                                    <p className="mb-0"><i className="fas fa-link mr-1"></i>View Video Report</p>
                                                </div>
                                                <div className="col-sm-7 col-12">
                                                    <p className=" mb-0">{patient.videoLink}</p>
                                                </div>
                                            </div>
                                            <hr />
                                        </>
                                    )}
                                </div>
                                {/* Assigned To */}
                                <h5 className="py-0 d-inline-block">Assigned To:</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#a-details" aria-expanded="false" aria-controls="c-details">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="a-details" className="collapse">
                                    <div className="row">
                                        <div className="col-sm-5 col-12">
                                            <p className="mb-0">
                                                <i className="fas fa-user-headset mr-1"></i> Now
                                            </p>
                                        </div>
                                        <div className="col-sm-5">
                                            <Select
                                                options={assignOptions}
                                                value={patient ? assignOptions.find(option => option.value === patient.assign_to) : null}
                                                onChange={handleAssignSelect}
                                                isDisabled
                                            />
                                        </div>
                                    </div>
                                    <hr />
                                    <label className="font-weight-semibold">Assignation History:</label>
                                    <DataTable
                                        columns={columns1}
                                        data={filteredComments1}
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
                                        customStyles={customStyles3}
                                    />
                                    <hr />
                                </div>
                                {/* Assistant Comment */}
                                <h5 className="py-0 d-inline-block">Assistant Comment</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#assistant-comment" aria-expanded="false" aria-controls="assistant-comment">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="assistant-comment" className="collapse">
                                    <label className="font-weight-semibold">Assistant's Comments:</label>
                                    <DataTable
                                        columns={columns}
                                        data={filteredComments}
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
                                    <hr />
                                </div>
                                {/* Document Details */}
                                <h5 className="py-0 d-inline-block">Document Details</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#doc-details" aria-expanded="false" aria-controls="doc-details">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="doc-details" className="collapse">
                                    <div className="row">
                                        <div className="col-sm-5">
                                            <p className="mb-0"><i className="fad fa-id-card mr-1"></i> Passport</p>
                                        </div>
                                        <div className="col-sm-5">
                                            <p className=" mb-0">Passport-{patient && patient.patient_passport_number}</p>
                                        </div>
                                        <div className="col-sm-2 my-3 text-center">
                                            {patient && patient.patient_passport_photo && patient.patient_passport_photo.length > 0 && (
                                                <div className="image-container">

                                                    {patient.patient_passport_photo.map((photo, index) => {
                                                        const isGoogleDriveLink = typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                        const link = isGoogleDriveLink ? photo.url : `${window.location.origin}/${photo.url || photo.url}`;
                                                        return (
                                                            <a key={index} href={link} target="_blank" rel="noopener noreferrer">
                                                                <img
                                                                    src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                                                    alt={`Passport Document ${index + 1}`}
                                                                    width={80}
                                                                    height={80}
                                                                />
                                                                <div className="mt-2">
                                                                    <span>{photo.filename.length > 20
                                                                        ? `${photo.filename.substring(0, 20)}...`
                                                                        : photo.filename || 'Unnamed file'}</span>
                                                                </div>
                                                            </a> 
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="row">
                                        <div className="col-sm-5">
                                            <p className="mb-0"><i className="fad fa-id-badge mr-1"></i> Visa</p>
                                        </div>
                                        <div className="col-sm-5">
                                            <p className=" mb-0"> Visa-{patient && patient.patient_visa_number}</p>
                                        </div>
                                        <div className="col-sm-2 text-center">
                                            {patient && patient.patient_visa_photo && patient.patient_visa_photo.length > 0 && (
                                                <div className="image-container">
                                                    {patient.patient_visa_photo.map((photo, index) => {
                                                        const isGoogleDriveLink = typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                        const link = isGoogleDriveLink ? photo.url : `${window.location.origin}/${photo.url || photo.url}`;
                                                        return (
                                                            <a key={index} href={link} target="_blank" rel="noopener noreferrer">
                                                                <img
                                                                    src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                                                    alt={`Visa Document ${index + 1}`}
                                                                    width={80}
                                                                    height={80}
                                                                />
                                                                <div className="mt-2">
                                                                    <span>{photo.filename.length > 20
                                                                        ? `${photo.filename.substring(0, 20)}...`
                                                                        : photo.filename || 'Unnamed file'}</span>
                                                                </div>
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <hr />
                                </div>
                                {/* Uploads */}
                                <h5 className="py-0 d-inline-block">Uploads</h5>
                                <button className="float-right rotate-chevron btn btn-view" data-toggle="collapse" data-target="#uploads" aria-expanded="false" aria-controls="uploads">
                                    <i className="fal fa-chevron-down"></i>
                                </button>
                                <hr />
                                <div id="uploads" className="collapse">
                                    <div className="row social-image-row gallery">

                                        {docUploadUrl && docUploadUrl.length > 0 && (
                                            docUploadUrl.map((photo, index) => {
                                                const isGoogleDriveLink = typeof photo.url === 'string' && photo.url.includes('drive.google');
                                                const link = isGoogleDriveLink ? photo.url : `${window.location.origin}/${photo.url || photo.url}`;
                                                return (
                                                    <div key={index} className="col-12 col-sm-6 col-md-4 col-lg-3 text-center">
                                                        <a key={index} href={link} target="_blank" rel="noopener noreferrer">
                                                            <img
                                                                src={isPdf(photo.type) ? pdfIcon : imgIcon}
                                                                alt={`Visa Document ${index + 1}`}
                                                                width={80}
                                                                height={80}
                                                            />
                                                            <div className="mt-2">
                                                                <span>
                                                                    {photo.filename.length > 20
                                                                        ? `${photo.filename.substring(0, 20)}...`
                                                                        : photo.filename
                                                                        || 'Unnamed file'}
                                                                </span>
                                                            </div>
                                                        </a>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                    <hr />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </>
    );
}

export default PatientProfile;
