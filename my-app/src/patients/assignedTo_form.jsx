import React, { useEffect, useState } from 'react';
import http from "../../src/services/httpService"
import Select from 'react-select';
import DataTable from 'react-data-table-component';
import { useParams } from 'react-router-dom';

const AssignedTo = ({ patient, onHandleSubmit, loading2, setLoading2, decoded }) => {
    const [asst, setAsst] = useState([]);
    const [selectedAssignTo, setSelectedAssignTo] = useState('');
    const [assignedDetails, setAssistantComment] = useState([]);
    const [search, setSearch] = useState('');
    const [commentedBy, setCommentedBy] = useState('');
    const [data, setData] = useState([]);
    const { id } = useParams();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const fetchedData = async () => {
        try {
            const response = await http.get("/userData");
            const { data } = response;
            setAsst(data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchedData1 = async () => {
        try {
            const response = await http.get("/patient_list");
            const { data } = response;
            setData(data.patientlist)
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchedData();
        fetchedData1();
    }, []);

    useEffect(() => {
        if (patient) {
            setAssistantComment(patient.assigned_history || []);
            setCommentedBy(patient.assign_to);
            setSelectedAssignTo(patient.assign_to);
        }
    }, [patient]);

    const handleAssignSelect = (selectedOption) => {
        setSelectedAssignTo(selectedOption.value);
    };

    const assignOptions = asst.userData
        ? asst.userData
            .filter((ele) => ele.user_role === 'Medical Assistant')
            .sort((a, b) => a.user_name.localeCompare(b.user_name))
            .map((ele) => ({
                label: ele.user_name,
                value: ele.user_name
            }))
        : [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        onHandleSubmit(selectedAssignTo);

        const currentDate = new Date();
        const newComment = { from: patient.fromDate, to: currentDate, commentedBy: patient.assign_to, assignedTo: selectedAssignTo };
        const updatedComments = [...assignedDetails, newComment];
        const email = decoded.user_email;
        const generatedBy = decoded.user_role;

        setAssistantComment(updatedComments);

        if (patient) {
            const updatedPatient = {
                ...patient,
                assigned_history: updatedComments,
                assign_to: selectedAssignTo,
                assigned_person_email: email,
                generatedBy,
                fromDate: currentDate
            };
            try {
                setLoading2(true);
                await http.put(`/patientEditById/${patient.unique_id}`, updatedPatient);
                // swal("Success!", `Assigned 1 Patient to ${selectedAssignTo} Successfully!`, "success");
                setAlert({ visible: true, message: `Assigned 1 Patient to ${selectedAssignTo} Successfully!`, type: "success" });
            } catch (error) {
                console.error("Error updating patient data:", error);
            }
        }
    }

    const columns = [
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

    const filteredComments = assignedDetails
        .filter(item => {
            const lowerCaseSearch = search.toLowerCase();
            const commentedBy = item.commentedBy ? item.commentedBy.toLowerCase() : '';
            const assignedTo = item.assignedTo ? item.assignedTo.toLowerCase() : '';
            return (
                commentedBy.includes(lowerCaseSearch) ||
                assignedTo.includes(lowerCaseSearch)
            );
        })
        .reverse(); // Reverse the filtered results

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

    const customStyles1 = {
        control: (provided) => ({
            ...provided,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menu: (provided) => ({
            ...provided,
            marginTop: 0,
            borderRadius: 0,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menuList: (provided) => ({
            ...provided,
            padding: 0,
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isFocused ? '#009788' : '#fff',
            color: '#333',
        }),
    };

    return (
        <div>
            <h5 className="py-0 d-inline-block">Assigned To:</h5>
            <a href="#" data-toggle="collapse" data-target="#a-details" aria-expanded="false" aria-controls="c-details" className="float-right rotate-chevron btn btn-view">
                <i className="fal fa-chevron-down"></i>
            </a>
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
                            styles={customStyles1}
                            options={assignOptions}
                            value={assignOptions.find(option => option.value === selectedAssignTo)}
                            onChange={handleAssignSelect}
                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                        />
                    </div>
                    <div className="col-sm-5"></div>
                    <div className="col-sm-5">
                        {alert.visible && (
                            <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
                                <strong className="mr-1">
                                    {alert.type === "success" ? (
                                        <>
                                            <i className="fas fa-check-circle"></i> Success!
                                        </>
                                    ) : (
                                        <>
                                            <i class="fas fa-exclamation-circle"></i> Error!
                                        </>
                                    )}
                                </strong> {alert.message}
                                <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="col-sm-12">
                        <button className="btn btn-primary btn-md float-right mt-1 btn-multiple-state" onClick={handleSubmit}>
                            {loading2 ? <span class="spinner-border spinner-border-sm"></span> : 'Update'}
                        </button>
                    </div>
                </div>
                <hr />
                <label className="font-weight-semibold">Assignation History:</label>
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
        </div>
    );
};

export default AssignedTo;
