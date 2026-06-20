import React, { useEffect, useState, useCallback, useMemo } from 'react';
import DataTable from "react-data-table-component";
import http from "../services/httpService";
import { notificationActions } from '../store/notificationsSlice.js';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const Notifications = ({ decoded }) => {
    const dispatch = useDispatch();
    const data = useSelector((store) => store.notifications);
    const navigate = useNavigate();

    const [search, setSearch] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [id, setId] = useState("");
    const [unique_id, setUniqueId] = useState("");

    const postDelete = useCallback(async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                dispatch(notificationActions.deleteNotification(obj.id));
                // swal("Success!", response.data.message, "success");
                $('#notificationModalOpen').modal('hide');
            } else {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            swal("Error", "An error occurred while deleting the data", "error");
        }
    }, [dispatch]);

    const handleDelete = useCallback(async (id) => {
        try {
            const confirmDelete = await swal({
                title: "Are you sure?",
                text: "Do you want to delete data?",
                icon: "warning",
                buttons: true,
                dangerMode: true,
            });

            if (confirmDelete) {
                await postDelete(`/notifications/${id}`, { id });
            }
        } catch (error) {
            swal("Error", "An error occurred while deleting the data", "error");
        }
    }, [postDelete]);

    const putData = async (url, row) => {
        try {
            const response = await http.put(url, { isRead: true });
            if (response.status === 200) {
                dispatch(notificationActions.updateNotification({
                    notification_id: row.notification_id,
                    isRead: true
                }));
            } else {
                console.log(response.data.message);
            }
        } catch (ex) {
            console.log(ex.response?.data?.message || "Error updating notification");
        }
    };
    const handleViewDetails = useCallback((row) => {
        setTitle(row.title);
        setDescription(row.description);
        setId(row.notification_id)
        setUniqueId(row.unique_id ? row.unique_id : null);

        putData(`/notifications/${row.notification_id}`, row);
    }, [dispatch]);

    const fetchedData = useCallback(async () => {
        try {
            const response = await http.get("/notifications");
            const { data } = response;
            const filteredNotifications =
                (decoded.user_role === "Super Admin" || decoded.user_role === "Admin")
                    ? data
                    : data.filter(notification => notification.assign_to === decoded.user_name);
            dispatch(notificationActions.allNotification(filteredNotifications));
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [decoded.user_role, decoded.user_name, dispatch]);

    useEffect(() => {
        fetchedData();
    }, [fetchedData]);

    const handleEdit = useCallback((unique_id) => {
        navigate('/edit_patient', { state: { id: unique_id } });
    }, [navigate]);

    const handleAssigned = useCallback(() => {
        navigate('/assigned_patients');
    }, [navigate]);

    const formatDateTime = useCallback((dateString) => {
        const dateTime = new Date(dateString);
        return `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
    }, []);

    const filteredData = useMemo(() => {
        return data.filter((ele) =>
            ele.title.toLowerCase().includes(search.toLowerCase()) ||
            ele.description.toLowerCase().includes(search.toLowerCase()) ||
            ele.generatedBy.toLowerCase().includes(search.toLowerCase()) ||
            formatDateTime(ele.date).toLowerCase().includes(search.toLowerCase())
        ).reverse();
    }, [search, data, formatDateTime]);

    const columns = useMemo(() => [
        {
            name: "Action",
            cell: row => (
                <a href="" data-toggle="modal" data-target="#notificationModalOpen" className="btn btn-view btn-xs" onClick={() => handleViewDetails(row)}><i className="fad fa-eye"></i></a>
            )
        },
        {
            name: "Title",
            cell: row => (
                <span style={{ fontWeight: row.isRead ? "normal" : "bold" }}>
                    {row.title}
                </span>
            ),
            sortable: true,
        },
        {
            name: "Description",
            cell: row => (
                <span style={{ fontWeight: row.isRead ? "normal" : "bold" }}>
                    {row.description}
                </span>
            ),
            sortable: true,
        },
        {
            name: "Generated By:",
            cell: row => (
                <span style={{ fontWeight: row.isRead ? "normal" : "bold" }}>
                    {row.generatedBy}
                </span>
            ),
            sortable: true
        },
        {
            name: "Date",
            cell: row => (
                <span style={{ fontWeight: row.isRead ? "normal" : "bold" }}>
                    {formatDateTime(row.date)}
                </span>
            ),
            sortable: true
        },
        {
            name: "Time",
            selector: row => {
                const dateTime = new Date(row.date); // Assuming the date is stored in 'row.date'
                const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
                return (
                    <span style={{ fontWeight: row.isRead ? "normal" : "bold" }}>
                        {formattedTime}
                    </span>
                );
            },
            sortable: true
        },
    ], [handleViewDetails, formatDateTime]);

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
                '&:first-child, &:nth-last-child(1), &:nth-last-child(2)': {
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(2)': {
                    width: '250px !important',
                    maxWidth: '250px !important',
                    minWidth: '250px !important',
                },
                '&:nth-last-child(3)': {
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
                },
                borderRight: '1px solid #e0e0e0', // Right border color
                borderLeft: '1px solid #edeeee', // Left border color
            },
        },
        cells: {
            style: {
                '&:first-child, &:nth-last-child(1), &:nth-last-child(2)': {
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
                    textAlign: 'center !important',
                    justifyContent: 'center !important',
                },
                '&:nth-child(2)': {
                    width: '250px !important',
                    maxWidth: '250px !important',
                    minWidth: '250px !important',
                },
                '&:nth-last-child(3)': {
                    width: '150px !important',
                    maxWidth: '150px !important',
                    minWidth: '150px !important',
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
        <>
            <div className="container-fluid">
                {/* Row 1 */}
                <div className="row">
                    <div className="col-12">
                        <div className="d-inline">
                            <div className="row">
                                <div className="col-6">
                                    <h2 className="p-2">Notifications</h2>
                                </div>
                                <div className="col-6"> <span>&nbsp;</span> </div>
                            </div>
                        </div>
                        <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                    </div>
                </div>
                {/* Row 1 Ends */}

                {/* Row 2 */}
                <div className="row">
                    <div className="col-12">
                        <div className="card mb-4">
                            <div className="card-body">
                                <DataTable
                                    columns={columns}
                                    data={filteredData}
                                    pagination
                                    paginationPerPage={200} // Set default number of rows per page to 200
                                    paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
                                    // selectableRows
                                    selectableRowsHighlight
                                    highlightOnHover
                                    subHeader
                                    fixedHeader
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
                {/* Row 2 Ends */}
            </div>

            {/* <!-- View Notification Modal --> */}
            <div className="modal" id="notificationModalOpen" tabindex="-1" role="dialog" aria-labelledby="viewModal" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                        <div className="modal-body bg-light">
                            <div className="form-row">
                                <div className="col-12">
                                    <p className="font-weight-semibold mb-0">Title:</p>
                                    <p className="mb-0">{title}</p>
                                </div>
                            </div>
                            <hr />
                            <div className="form-row">
                                <div className="col-12">
                                    <p className="font-weight-semibold mb-0">Description:</p>
                                    <p className="mb-0">{description}
                                        {title !== "IMW CRM User Role Change" ? (
                                            title === "IMW CRM Patient Assigned" ? (
                                                <a href="javascript:void(0);" data-dismiss="modal" onClick={handleAssigned}>
                                                    <i className="fal fa-external-link-square ml-2"></i> View Detail
                                                </a>
                                            ) : (
                                                <a href="javascript:void(0);" data-dismiss="modal" onClick={() => handleEdit(unique_id)}>
                                                    <i className="fal fa-external-link-square ml-2"></i> View Detail
                                                </a>
                                            )
                                        ) : null}</p>
                                </div>
                            </div>
                            <div className="form-row mt-3">
                                <div className="col-12 text-center">
                                    {decoded && ["Super Admin"].includes(decoded.user_role) && (
                                        <button className="btn btn-primary mr-1" onClick={() => handleDelete(id)}>Delete</button>
                                    )}
                                    <button type="button" className="btn btn-outline-danger ml-1" data-dismiss="modal">Close</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- View Notification Modal Ends --> */}
        </>
    );
};

export default Notifications;
