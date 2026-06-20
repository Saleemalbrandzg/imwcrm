import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import http from "../services/httpService";

function ViewProfile({ decoded }) {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = location.state || {}; // Extract the ID from state    
    const [user, setUsers] = useState([]);
    const [userForm, setUserForm] = useState({
        user_name: "",
        user_email: "",
        user_mobile: "",
        user_address: "",
        user_photo: "",
        user_jobtitle: "",
        user_company: "",
        user_role: "",
        user_account: "",
        user_access: "",
        login_sessions: []
    });
    const [userPreview, setUserPreview] = useState("");
    const fetchData = async () => {
        try {
            const respUsers = await http.get("/userData");
            const users = respUsers.data.userData;
            setUsers(users);
            if (id) {
                const user = users.find(u => u.user_id === id);
                if (user) {
                    setUserForm(user);
                }
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const putData = async (url, values) => {
        try {
            const formData = new FormData();
            Object.entries(values).forEach(([key, value]) => {
                if (key === "user_photo") {
                    if (value instanceof File) {
                        formData.append(key, value);
                    } else if (typeof value === "string") {
                        // Assuming user_photo is already a data URL
                        formData.append(key, value);
                    }
                } else {
                    formData.append(key, value);
                }
            });

            const response = await http.put(url, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.status === 200) {
                // swal("Success", response.data.message, "success");
                // navigate("/users");
                window.location.reload();
            } else {
                throw new Error(`Unexpected status code: ${response.status}`);
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                swal("Error", error.response.data.message, "error");
            } else {
                console.error("Error:", error);
                swal("Error", "An unexpected error occurred", "error");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const userForm1 = { ...userForm };
        try {
            if (id) {
                await putData(`/userEdit/${id}`, userForm1);
            }
        } catch (error) {
            console.error("Error:", error);
            swal("Error", "An unexpected error occurred", "error");
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);

        const day = date.getDate().toString().padStart(2, '0');
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();

        const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const dayOfWeek = daysOfWeek[date.getDay()];

        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'

        return `${day}-${month}-${year}, ${dayOfWeek}, ${hours}:${minutes}:${seconds} ${ampm}`;
    };

    const formattedDate = user.length > 0
        ? formatDate(user.find(u => u.user_id === id)?.user_date)
        : null;

    const handleEdit = (id) => {
        navigate('/edit_user', { state: { id: id } })
    };

    // Construct the dynamic profile picture URL
    const baseUrl = window.location.origin; // Get the current base URL
    const findUserIndexById = (id) => {
        if (user && user.length > 0 && id !== undefined) {
            return user.findIndex((user) => user.user_id === id);
        }
        return -1;
    };
    // Get the index of the user based on id
    const userIndex = findUserIndexById(id);

    // Construct the profile picture URL based on the user index
    const profilePictureUrl = userIndex !== -1
        ? `${baseUrl}/${user[userIndex].user_photo}`
        : "/src/assets/img/profiles/user-1.jpg";

    return (
        <div className="container-fluid">
            {user && (
                <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="row">
                        <div className="col-12">
                            <div className="d-inline">
                                <div className="row">
                                    <div className="col-6">
                                        <h2 className="p-2">Profile</h2>
                                    </div>
                                    <div className="col-6">
                                        {decoded && ["Super Admin", "Admin"].includes(decoded.user_role) && <a href="javascript:void(0);" onClick={() => handleEdit(id)} type="button" className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state"><i className="far fa-user-edit"></i> Edit Profile</a>}
                                    </div>
                                </div>
                            </div>
                            <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                        </div>
                    </div>
                    {/* Row 1 Starts */}
                    <div className="row">
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-lg-4">
                                            <div className="text-center">
                                                <img className="profile_picture" src={userPreview ? userPreview : profilePictureUrl} alt="" />
                                                <h2 className="my-4">{userForm.user_name}</h2>
                                            </div>
                                        </div>
                                        <div className="col-lg-8">
                                            <h3 className="d-inline-block">Profile</h3>
                                            <div className="separator mb-3"></div>
                                            <table width="100%" className="text-muted">
                                                <tbody>
                                                    <tr>
                                                        <td width="40%">Name</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_name}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">E-mail ID</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_email}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Mobile</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_mobile}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Job Title</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_jobtitle}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Company</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_company}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Address</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_address}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Profile Photo</td>
                                                        <td width="10%">:</td>
                                                        <td><a href='' className="text-primary" data-toggle="modal" data-target="#editProfilePic">Upload Photo</a></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-lg-4"><span>&nbsp;</span></div>
                                        {/* Status */}
                                        <div className="col-lg-8">
                                            <h3 className="d-inline-block mt-4">Status</h3>
                                            <div className="separator mb-3"></div>
                                            <table width="100%" className="text-muted">
                                                <tbody>
                                                    <tr>
                                                        <td width="40%">Role</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_role}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Account Status</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_account}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Access Status</td>
                                                        <td width="10%">:</td>
                                                        <td>{userForm.user_access}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Date Registered</td>
                                                        <td width="10%">:</td>
                                                        <td>{formattedDate}</td>
                                                    </tr>
                                                    <tr>
                                                        <td width="40%">Login Sessions</td>
                                                        <td width="10%">:</td>
                                                        <td>
                                                            <button
                                                                className="btn btn-header-light btn-xs"
                                                                data-toggle="collapse"
                                                                data-target="#session"
                                                                aria-expanded="false"
                                                                aria-controls="session"
                                                                onClick={(e) => e.preventDefault()}
                                                            >View</button>
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                        {/* Status Ends */}
                                        {/* Login Sessions */}
                                        <div className="col-lg-4"><span>&nbsp;</span></div>
                                        <div className="col-lg-8">
                                            <div className="collapse" id="session">
                                                <div className="card card-body bg-light mt-2">
                                                    <h3 className="d-inline-block">Login Sessions</h3>
                                                    <div className="separator mb-3"></div>
                                                    {userForm.login_sessions.length > 0 ? (
                                                        <table className="table text-muted">
                                                            <thead>
                                                                <tr>
                                                                    <th>S.No.</th>
                                                                    <th>Login Time</th>
                                                                    <th>Logout Time</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {userForm.login_sessions.slice(0, 5).map((session, index) => (
                                                                    <tr key={index}>
                                                                        <td>{index + 1}</td>
                                                                        <td>{session.loginTime ? formatDate(session.loginTime) : ""}</td>
                                                                        <td>{session.logoutTime ? formatDate(session.logoutTime) : ""}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    ) : (
                                                        <p>No login sessions found.</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        {/* Login Sessions Ends */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Row 1 Ends */}

                    {/* <!-- Edit Profile Pic Modal --> */}
                    <div className="modal" id="editProfilePic" tabIndex="-1" role="dialog">
                        <div className="modal-dialog" role="document">
                            <div className="modal-content">
                                <div className="modal-body card">
                                    <div className="form-row">
                                        <div className="col-10">
                                            <h4 className="d-inline-block mb-3">Edit Profile Pic</h4>
                                        </div>
                                        <div className="col-2">
                                            <button type="button" className="close" aria-label="Close" data-target="#editProfilePic" data-toggle="modal" aria-expanded="true">
                                                <span aria-hidden="true">&times;</span>
                                            </button>
                                        </div>
                                    </div>
                                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                                    <div className="form-row">
                                        <div className="form-group col-12 has-float-label text-center">
                                            <input
                                                type="file"
                                                accept="image/png, image/gif, image/jpeg"
                                                name="user_photo"
                                                onChange={(event) => {
                                                    setUserForm({ ...userForm, user_photo: event.currentTarget.files[0] });
                                                    if (event.currentTarget.files && event.currentTarget.files[0]) {
                                                        let reader = new FileReader();
                                                        reader.onload = (e) => {
                                                            setUserPreview(e.target.result); // Set preview image URL in state
                                                        };
                                                        reader.readAsDataURL(event.currentTarget.files[0]);
                                                    }
                                                }}
                                                className="form-control"
                                                title="Upload an image"
                                            />
                                            <div className='mt-3'>
                                                <img src={userPreview ? userPreview : profilePictureUrl} alt="Preview" style={{ maxWidth: '300px', maxHeight: '300px' }} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="submit" className="btn btn-primary" data-toggle="modal" data-target="#editProfilePic">Update</button>
                                        <button type="button" className="btn btn-outline-danger" data-dismiss="modal">Close</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* <!-- Edit Profile Pic Modal Ends --> */}
                </form>
            )}
        </div>
    );
}

export default ViewProfile;
