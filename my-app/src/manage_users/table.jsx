import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import http from "../services/httpService";
import { useDispatch, useSelector } from "react-redux";
import { userActions } from "../store/userSlice";
import DataTable from "react-data-table-component";

function Users_Table({ decoded }) {
    const users = useSelector((store) => store.users);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");

    const handleView = useCallback((id) => {
        navigate('/view_profile', { state: { id } });
    }, [navigate]);

    const handleEdit = useCallback((id) => {
        navigate('/edit_user', { state: { id } });
    }, [navigate]);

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
                let response = await http.deleteApi(`/deleteUser/${id}`);
                if (response.status === 200) {
                    dispatch(userActions.deleteUser(response.data._id));
                    // swal("Good job!", response.data.message, "success");
                } else {
                    swal("Oops", response.data.message, "error");
                }
            }
        } catch (error) {
            console.log(error)
            swal("Error", "An error occurred while deleting the data", "error");
        }
    }, [dispatch]);

    useEffect(() => {
        (async () => {
            try {
                let { data } = await http.get("/userData");
                dispatch(userActions.addInitialItems(data.userData));
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        })();
    }, [dispatch]);

    const filteredData = useMemo(() => {
        return users.filter(user =>
            (roleFilter === "All" || user.user_role === roleFilter) &&
            (user.user_name.toLowerCase().includes(search.toLowerCase()) ||
                user.user_role.toLowerCase().includes(search.toLowerCase()) ||
                user.user_account.toLowerCase().includes(search.toLowerCase()) ||
                user.user_access.toLowerCase().includes(search.toLowerCase()))
        ).sort((a, b) => a.user_name.localeCompare(b.user_name));
    }, [search, users, roleFilter]);

    const columns = useMemo(() => [
        {
            name: "Profile Pic",
            selector: row => <img className="rounded p-1" width={50} height={50} src={row.user_photo} alt="Profile" />,
            sortable: true,
        },
        {
            name: "Name",
            selector: row => row.user_name,
            sortable: true,
            wrap: true
        },
        {
            name: "Role",
            selector: row => row.user_role,
            sortable: true,
        },
        {
            name: "Account Status",
            selector: row => <span className={row.user_account === 'ACTIVE' ? 'badge on-trip' : 'badge status-leave'}>{row.user_account}</span>,
            sortable: true,
        },
        {
            name: "Access Status",
            selector: row => <span className={row.user_access === 'ENABLED' ? 'badge on-trip' : 'badge status-leave'}>{row.user_access}</span>,
            sortable: true,
        },
        {
            name: "Action",
            cell: row => (
                <>
                    <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handleView(row.user_id)}><i className="fad fa-eye"></i></a>
                    <a href="javascript:void(0);" onClick={() => handleEdit(row.user_id)} className="btn btn-edit btn-xs mr-1"><i className="fa fa-pencil"></i></a>
                    {decoded && ["Super Admin"].includes(decoded.user_role) && (
                        <a href="javascript:void(0);" onClick={() => handleDelete(row.user_id)} className="btn btn-delete btn-xs"><i className="fad fa-trash"></i></a>
                    )}
                </>
            )
        },
    ], [handleView, handleEdit, handleDelete, decoded]);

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
    }   
    
    const handleRoleFilter = useCallback((role) => {
        setRoleFilter(role);
    }, []);
    
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">All User</h2>
                            </div>
                            <div className="col-6">
                                {
                                    decoded && ["Super Admin"].includes(decoded.user_role) &&
                                    <Link to="/add_users" type="button" className="btn btn-primary btn-sm float-right p-2 px-4 btn-multiple-state"><i className="fal fa-plus"></i> Add User</Link>
                                }
                            </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                </div>
            </div>
            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <ul className="nav nav-tabs card-header-tabs ml-0" role="tablist">
                            <li className="nav-item"><a className="nav-link active" id="all" data-toggle="tab" href="#first" role="tab" aria-controls="first" aria-selected="true" onClick={() => handleRoleFilter("All")}>All</a></li>
                            <li className="nav-item"><a className="nav-link" id="viewer" data-toggle="tab" href="#second" role="tab" aria-controls="second" aria-selected="true" onClick={() => handleRoleFilter("Viewer")}>Viewer</a></li>
                            <li className="nav-item"><a className="nav-link" id="medical_assistant" data-toggle="tab" href="#third" role="tab" aria-controls="third" aria-selected="true" onClick={() => handleRoleFilter("Medical Assistant")}>Medical Assistant</a></li>
                            <li className="nav-item"><a className="nav-link" id="hospital_coordinator" data-toggle="tab" href="#fourth" role="tab" aria-controls="fourth" aria-selected="true" onClick={() => handleRoleFilter("Hospital Coordinator")}>Hospital Coordinator</a></li>
                            <li className="nav-item"><a className="nav-link" id="data_manager" data-toggle="tab" href="#fifth" role="tab" aria-controls="fifth" aria-selected="true" onClick={() => handleRoleFilter("Data Manager")}>Data Manager</a></li>
                            <li className="nav-item"><a className="nav-link" id="admin" data-toggle="tab" href="#sixth" role="tab" aria-controls="sixth" aria-selected="true" onClick={() => handleRoleFilter("Admin")}>Admin</a></li>
                            <li className="nav-item"><a className="nav-link" id="super_admin" data-toggle="tab" href="#seventh" role="tab" aria-controls="seventh" aria-selected="true" onClick={() => handleRoleFilter("Super Admin")}>Super Admin</a></li>
                        </ul>
                        <div className="tab-content">
                            <div className="tab-pane show active" id="first" role="tabpanel" aria-labelledby="all">
                                <div className="row">
                                    <div className="col-12">
                                        <div className="card-body">
                                            {users.length > 0 ? (
                                                <DataTable
                                                    columns={columns}
                                                    data={filteredData}
                                                    // pagination
                                                    fixedHeader
                                                    // fixedHeaderScrollHeight='450px'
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
                                            ) : (
                                                <div>No data available in table</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Add more tab panes for other tabs */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Users_Table;