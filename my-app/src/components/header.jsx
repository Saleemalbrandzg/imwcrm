import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import auth from "../services/auth.js";
import { jwtDecode } from "jwt-decode";
import http from "../services/httpService";
import { notificationActions } from '../store/notificationsSlice.js';
import { useDispatch } from "react-redux";

function Header({ setActiveMenu, setActiveSubmenu, notifications, setNotifications, setUpdate }) {
    const [firstLogo, setFirst] = useState([]);
    const [user, setUser] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [ids, setId] = useState("");
    const [unique_id, setUniqueId] = useState("");

    //Notification Delete or Model Starts:-----------------------------------
    const postDelete = async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                swal("Success!", response.data.message, "success");
                dispatch(notificationActions.deleteNotification(obj.id));
                // Fetch updated notifications after successful deletion
                setUpdate(true);
                // Close the modal after a successful submission**************************
                $('#notificationModal').modal('hide');
            } else if (response.status === 400) {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                swal("Oops", ex.response.data.message, "error");
            } else {
                // Handle any unexpected errors
                swal("Error", "An error occurred while deleting the data", "error");
            }
        }
    };

    const handleDelete = async (id) => {
        try {
            const confirmDelete = await swal({
                title: "Are you sure?",
                text: "Once deleted, you will not be able to recover!",
                icon: "warning",
                buttons: true,
                dangerMode: true,
            });

            if (confirmDelete) {
                await postDelete(`/notifications/${id}`, { id });
            } else {
                swal("Your data is safe!");
            }
        } catch (error) {
            // Handle any unexpected errors
            swal("Error", "An error occurred while deleting the data", "error");
        }
    };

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
        setId(row.notification_id);
        setUniqueId(row.unique_id || null);

        putData(`/notifications/${row.notification_id}`, row);
    }, [dispatch]);


    //Notification Delete or Model Ends:-----------------------------------

    const handleSubMenuClick = (path, menu) => {
        setActiveSubmenu(path);
        setActiveMenu(menu);
    };

    const handleView = (id) => {
        navigate('/view_profile', { state: { id: id } });
    };

    const token = auth.getUser();
    let decoded = "";
    if (token) {
        decoded = jwtDecode(token);
    }

    let userName = "";
    let userRole = "";
    if (!isLoading && decoded) {
        const userObj = user.find((ele) => ele.user_id === decoded.user_id);
        if (userObj) {
            userName = userObj.user_name;
            userRole = userObj.user_role;
        }
    }

    let id = null;
    if (decoded) {
        const userObj = user.find((ele) => ele.user_id === decoded.user_id);
        if (userObj) {
            id = userObj.user_id;
        }
    }

    async function fetchData() {
        try {
            const [logoResponse, userResponse] = await Promise.all([
                http.get("/logo"),
                http.get("/userData"),
            ]);

            setFirst(logoResponse.data);
            setUser(userResponse.data.userData);

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    const foundUser = decoded && user.length > 0
        ? user.find((ele) => ele.user_email === decoded.user_email)
        : null;

    const baseUrl = window.location.origin;
    const profilePictureUrl = foundUser?.user_photo
        ? `${baseUrl}/${foundUser.user_photo}`
        : "/src/assets/img/profiles/user-1.jpg";

    // Calculate the unread notifications count
    const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

    const handleEdit = (unique_id) => {
        if (!description) {
            console.warn("Description is undefined or empty.");
            return;
        }
    
        if (description.includes("Report")) {
            navigate('/response_patients', { state: { id: unique_id } });
        } else if (description.includes("Consultation")) {
            navigate('/online_consultation', { state: { id: unique_id } });
        } else if (description.includes("Invitation")) {
            navigate('/invitation', { state: { id: unique_id } });
        } else if (description.includes("Appointment")) {
            navigate('/appointment', { state: { id: unique_id } });
        } else if (description.includes("Pick and Drop")) {
            navigate('/pickdrop', { state: { id: unique_id } });
        } else {
            console.warn("No matching keyword found in description.");
        }
    };    

    const handleAssigned = () => {
        navigate('/assigned_patients');
    };

    return (
        <>
            <nav className="navbar fixed-top">
                <div className="d-flex align-items-center navbar-left">
                    <a href="javascript:void(0);" className="menu-button d-none d-md-block">
                        <svg className="main" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 17">
                            <rect x="0.48" y="0.5" width="7" height="1" />
                            <rect x="0.48" y="7.5" width="7" height="1" />
                            <rect x="0.48" y="15.5" width="7" height="1" />
                        </svg>
                        <svg className="sub" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 17">
                            <rect x="1.56" y="0.5" width="16" height="1" />
                            <rect x="1.56" y="7.5" width="16" height="1" />
                            <rect x="1.56" y="15.5" width="16" height="1" />
                        </svg>
                    </a>
                    <a href="javascript:void(0);" className="menu-button-mobile d-xs-block d-sm-block d-md-none">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 17">
                            <rect x="0.5" y="0.5" width="25" height="1" />
                            <rect x="0.5" y="7.5" width="25" height="1" />
                            <rect x="0.5" y="15.5" width="25" height="1" />
                        </svg>
                    </a>
                </div>
                <Link className="navbar-logo" to="/" onClick={() => handleSubMenuClick('dashboard')}>
                    <span className="logo d-none d-xs-block"></span>
                    <span className="logo-mobile d-block d-xs-none"></span>
                </Link>
                <div className="navbar-right">
                    <div className="header-icons d-inline-block align-middle">
                        <div className="position-relative d-inline-block">
                            <button
                                className="header-icon btn mr-2"
                                type="button"
                                id="notificationButton"
                                data-toggle="dropdown"
                                aria-haspopup="true"
                                aria-expanded="false"
                            >
                                <i
                                    className="fa fa-bell"
                                    aria-hidden="true"
                                    style={{
                                        fontSize: '20px'
                                    }}
                                ></i>
                                <span
                                    className={`count mr-2 ${unreadNotificationsCount > 0 ? 'pulse-animation' : ''}`}
                                    style={{
                                        fontSize: '9px',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        border: unreadNotificationsCount > 0 ? '1px solid red' : '1px solid #104099',
                                        borderRadius: '10px',
                                        position: 'absolute',
                                        width: '18px',
                                        height: '15px',
                                        textAlign: 'center',
                                        fontWeight: 700,
                                        top: '-3px',
                                        right: '-2px',
                                        lineHeight: '14px',
                                        backgroundColor: unreadNotificationsCount > 0 ? 'red' : '#104099',
                                    }}
                                >
                                    {unreadNotificationsCount}
                                </span>
                            </button>

                            <div className="dropdown-menu dropdown-menu-right mt-3 position-absolute" id="notificationDropdown" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                <div>
                                    {
                                        notifications.length > 0 && notifications.slice(0, 10).map((ele, index) => {
                                            const dateTime = new Date(ele.date);
                                            const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                                            const formattedTime = `${dateTime.getHours() % 12 || 12}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;

                                            return (
                                                <div className="d-flex flex-row mb-2 pb-2 border-bottom" key={index}>
                                                    <a href="javascript:void(0);" data-toggle="modal" data-target="#notificationModal" onClick={() => handleViewDetails(ele)}>
                                                        <p className={`mb-1 ${!ele.isRead ? 'font-weight-bold' : 'font-weight-normal'}`}>
                                                            {ele.title}
                                                        </p>
                                                        <p className={`mb-0 ${!ele.isRead ? 'font-weight-bold' : 'font-weight-normal'}`}>
                                                            {formattedDate} - {formattedTime}
                                                        </p>
                                                    </a>
                                                </div>
                                            );
                                        })
                                    }
                                    {
                                        decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <div className="d-flex flex-row">
                                            <p className="font-weight-medium mb-1">
                                                <Link to="/notifications">View All <i className="ml-2 far fa-external-link-alt"></i></Link>
                                            </p>
                                        </div>
                                    }
                                </div>
                            </div>
                        </div>
                        <button className="header-icon btn d-none d-sm-inline-block" type="button" id="fullScreenButton">
                            <i className="fal fa-expand-arrows"></i>
                            <i className="fal fa-compress-arrows-alt"></i>
                        </button>
                    </div>
                    <div className="user d-inline-block">
                        <button className="btn btn-empty p-0" type="button" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                            <span className="name">{userName}</span>
                            <span>
                                <img className="rounded-circle p-1" width={50} height={40} src={profilePictureUrl} />
                            </span>
                        </button>
                        <div className="dropdown-menu dropdown-menu-right mt-3">
                            {
                                decoded && ["Super Admin", "Admin", "Data Manager", "Hospital Coordinator", "Medical Assistant", "Viewer"].includes(decoded.user_role) && <a href="javascript:void(0);" className="dropdown-item" onClick={() => handleView(id)}><i className="fal fa-user-circle mr-1"></i> Profile</a>
                            }
                            {/* {
                            decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <Link className="dropdown-item" to="/change_password">
                                <i className="fal fa-lock-open-alt mr-1"></i> Change Password</Link>
                        } */}
                            <Link className="dropdown-item" to="/logout">
                                <i className="fal fa-power-off mr-1"></i> Log Out</Link>
                            {
                                decoded && ["Super Admin", "Admin", "Data Manager", "Medical Assistant", "Coordinator"].includes(decoded.user_role) && <Link className="dropdown-item" to="/notifications">
                                    <i className="fas fa-bell mr-1"></i> All Notification</Link>
                            }
                        </div>
                    </div>
                </div>
            </nav>

            {/* <!-- View Notification Modal --> */}
            <div className="modal" id="notificationModal" tabindex="-1" role="dialog" aria-labelledby="viewModal" aria-hidden="true">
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
                                        <button className="btn btn-primary mr-1" onClick={() => handleDelete(ids)}>Delete</button>
                                    )}
                                    <button type="button" className="btn btn-outline-danger ml-1" data-dismiss="modal">Close</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <!-- View Notification Modal Ends --> */}

            <style>{`
    @keyframes pulse {
        0% {
            transform: scale(1);
            opacity: 0.9;
        }
        50% {
            transform: scale(1.2);
            opacity: 1;
        }
        100% {
            transform: scale(1);
            opacity: 0.9;
        }
    }

    .pulse-animation {
        animation: pulse 1s infinite;
    }
`}</style>
        </>
    )
}

export default Header;
