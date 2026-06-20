import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import http from "../../src/services/httpService";
import Select from 'react-select';

const AssistantComment = ({ status, patient, loading3, setLoading3, appointment, consultation }) => {
    const [assistantComment, setAssistantComment] = useState([]);
    const [comment, setComment] = useState('');
    const [patientHealth, setPatientHealth] = useState('');
    const [commentedBy, setCommentedBy] = useState('');
    const [search, setSearch] = useState('');
    const [commentError, setCommentError] = useState('');
    const [patientHealthError, setPatientHealthError] = useState('');
    const [generalError, setGeneralError] = useState('');
    const [patient_status, setStatus] = useState('');
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
    const [statusDate, setStatusDate] = useState("");
    const [errorDate, setDateError] = useState("");

    const handleDateChange = (e) => {
        const selectedDate = e.target.value;
        setStatusDate(selectedDate);
        setDateError("");
    };

    useEffect(() => {
        if (patient) {
            setAssistantComment(patient.assistant_comment || []);
            setCommentedBy(patient.assign_to);
            setStatus(patient.patient_status);
        }
    }, [patient]);
    const handleCommentChange = (event) => {
        const { name, value } = event.target;
        if (name === 'comment') {
            setComment(value);
            if (value.length > 1000) {
                setCommentError('Comment cannot exceed 1000 characters.');
            } else {
                setCommentError('');
            }
        } else if (name === 'patientHealth') {
            setPatientHealth(value);
            if (value.length > 1000) {
                setPatientHealthError('Patient health condition cannot exceed 1000 characters.');
            } else {
                setPatientHealthError('');
            }
        }

        // Reset general error when typing
        setGeneralError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!statusDate) {
            // If date is not selected, set the error message
            setDateError("Please select a date.");
            return;
        }

        if (!comment && !patientHealth) {
            setGeneralError('Please provide either an Assistant Comment or Patient Health Condition.');
            return;
        }

        if (comment.length > 1000 || patientHealth.length > 1000) {
            setGeneralError('Please ensure both fields are within 1000 characters.');
            return;
        }

        const currentDate = new Date();
        const newComment = { status: patient_status, asstComment: comment, commentedBy, patientHealth, commentDate: currentDate, statusDate: statusDate };
        const updatedComments = [...assistantComment, newComment];
        setAssistantComment(updatedComments);

        if (patient) {
            try {
                setLoading3(true);
                const updatedPatient = {
                    ...patient,
                    assistant_comment: updatedComments,
                    patient_status: patient_status,
                };
                // Update the appointment only if there is a matching entry in the appointment array
                const currentAppointment = appointment.find(ele => ele.unique_id === patient.unique_id);
                const currentConsultation = consultation.find(ele => ele.unique_id === patient.unique_id);

                if (appointment.length > 0 && currentAppointment) {
                    if (currentAppointment.doctor_date) {
                        const appointmentDate = new Date(currentAppointment.doctor_date);
                        const updatedFormData = {
                            ...updatedPatient,
                            doctor_date: appointmentDate
                        };
                        await http.put(`/appointment/${patient.unique_id}`, updatedFormData);
                    }
                }
                if (consultation.length > 0 && currentConsultation) {
                    if (currentConsultation.consultation_date) {
                        const consultationDate = new Date(currentConsultation.consultation_date);
                        const updatedPatient1 = {
                            ...updatedPatient,
                            consultation_date: consultationDate
                        };
                        await http.put(`/online_consultation/${patient.unique_id}`, updatedPatient1);
                    }
                }
                const response = await http.put(`/patientEditById/${patient.unique_id}`, updatedPatient);
                if (response.status === 200) setAlert({ visible: true, message: 'Assistant Comment Added Successfully!', type: "success" });
                setLoading3(false);
            } catch (error) {
                console.error("Error updating patient data:", error);
            }
        }

        // Clear the input fields after submission
        setComment('');
        setPatientHealth('');
        setCommentError('');
        setStatusDate('');
        setPatientHealthError('');
        setGeneralError('');
    };

    const columns = [
        {
            name: "S.No.",
            selector: (row, index) => index + 1,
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

    const filteredComments = assistantComment
        .filter(
            item =>
                item.asstComment?.toLowerCase().includes(search.toLowerCase()) ||
                item.patientHealth?.toLowerCase().includes(search.toLowerCase()) ||
                item.commentedBy?.toLowerCase().includes(search.toLowerCase()) ||
                item.status?.toLowerCase().includes(search.toLowerCase())
        )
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

    const handleStatusSelect = (selectedOption) => {
        setStatus(selectedOption.value);
    };
    const statusOptions = status
        .sort((a, b) => a.status_name.localeCompare(b.status_name))
        .map(ele => ({
            label: ele.status_name,
            value: ele.status_name
        }));
    // CSS Starts for Select Dropdown**********************************************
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
    // CSS Ends for Select Dropdown**********************************************

    const inputStyles = {
        width: '100%',
        boxSizing: 'border-box',
        appearance: 'none',
        WebkitAppearance: 'none', // Ensures consistent appearance on iOS Safari
        maxWidth: '100%',
    };
    return (
        <>
            <h5 className="py-0 d-inline-block">Assistant Comment</h5>
            <a
                href="#"
                data-toggle="collapse"
                data-target="#assistant-comment"
                aria-expanded="false"
                aria-controls="assistant-comment"
                className="float-right rotate-chevron btn btn-view"
            >
                <i className="fal fa-chevron-down"></i>
            </a>
            <hr />
            <div id="assistant-comment" className="collapse">
                <div className="form-row">
                    <div className="col-sm-12 col-lg-3 form-group">
                        <label className="">
                            <i className="fad fa-comment-alt-plus mr-1"></i> Assistant Comment
                        </label>
                        <textarea
                            className="form-control"
                            placeholder="Enter Text..."
                            cols="10"
                            rows="5"
                            name="comment"
                            value={comment}
                            onChange={handleCommentChange}
                        ></textarea>
                        {commentError && <small className="text-danger">{commentError}</small>}
                    </div>
                    <div className="col-sm-12 col-lg-3 form-group">
                        <label htmlFor="">
                            <i className="fad fa-comment-alt-plus mr-1"></i> Patient Health Condition
                        </label>
                        <textarea
                            className="form-control"
                            placeholder="Enter Text..."
                            cols="10"
                            rows="5"
                            name="patientHealth"
                            value={patientHealth}
                            onChange={handleCommentChange}
                        ></textarea>
                        {patientHealthError && <small className="text-danger">{patientHealthError}</small>}
                    </div>
                    <div className="col-sm-12 col-lg-3 form-group">
                        <label htmlFor="">
                            <i className="fad fa-comment-alt-plus mr-1"></i> Patient Status
                        </label>
                        <Select
                            styles={customStyles1}
                            options={statusOptions}
                            value={statusOptions.find(option => option.value === patient_status)}
                            onChange={handleStatusSelect}
                            menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                            menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                        />
                    </div>
                    <div className="col-sm-12 col-lg-3 form-group">
                        <label htmlFor="">
                            <i className="fad fa-calendar-alt mr-1"></i> Patient Status Date & Time
                        </label>
                        <input
                            type="date"
                            id="status-date"
                            className="form-control"
                            style={inputStyles}
                            value={statusDate}
                            onChange={handleDateChange}
                            required
                        />
                        {/* Display error if no date is selected */}
                        {errorDate && (
                            <small className="text-danger mt-2">
                                {errorDate}
                            </small>
                        )}
                    </div>
                    <div className="col-sm-12 col-lg-6">
                        {alert.visible && (
                            <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
                                <strong className="mr-1">
                                    {alert.type === "success" ? (
                                        <>
                                            <i className="fas fa-check-circle"></i> Success!
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-exclamation-circle"></i> Error!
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
                        {generalError && <small className="text-danger">{generalError}</small>}
                        <button
                            type="button"
                            className="btn btn-primary btn-md float-right mt-2 btn-multiple-state"
                            onClick={handleSubmit}
                        >
                            {loading3 ? <span className="spinner-border spinner-border-sm"></span> : 'Update'}
                        </button>
                    </div>
                </div>
                <hr />
                <label className="font-weight-semibold">Comment History:</label>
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
        </>
    );
};

export default AssistantComment;
