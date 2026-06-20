import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useDispatch } from "react-redux";
import DataTable from "react-data-table-component";
import http from "../services/httpService";

function ManageRoles({ decoded }) {
    const dispatch = useDispatch();

    const [search, setSearch] = useState("");
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [userRes, roleRes] = await Promise.all([
                    http.get("/userData"),
                    http.get("/role")
                ]);

                setUsers(userRes.data.userData);
                setRoles(roleRes.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchAllData();
    }, []);

    const filteredData = useMemo(() => {
        return users
            .filter(user => user.user_name.toLowerCase().includes(search.toLowerCase()))
            .sort((a, b) => a.user_name.localeCompare(b.user_name));
    }, [search, users]);

    const putData = useCallback(async (url, values) => {
        try {
            const response = await http.put(url, values);
            if (response.status === 200) {
                swal("Success", response.data.message, "success");
            } else {
                throw new Error(`Unexpected status code: ${response.status}`);
            }
        } catch (error) {
            swal("Error", error.response?.data?.message || "An unexpected error occurred", "error");
        }
    }, []);

    const handleRadioChange = useCallback(async (user_id, role) => {
        try {
            const updatedData = filteredData.map(user =>
                user.user_id === user_id ? { ...user, user_role: role, generatedBy: decoded.user_role } : user
            );

            const user = updatedData.find(user => user.user_id === user_id);
            const confirmChange = await swal({
                title: "Confirm Role Change",
                text: `Are you sure you want to change ${user.user_name}'s role to ${role}?`,
                icon: "warning",
                buttons: true,
                dangerMode: true,
            });

            if (confirmChange) {
                setUsers(updatedData);
                await putData(`/userEdit/${user_id}`, { ...user });
            } else {
                swal("Role Change Cancelled", `The role for ${user.user_name} has not been changed.`, "info");
            }
        } catch (error) {
            swal("Error", "An error occurred while changing the role", "error");
        }
    }, [filteredData, putData, decoded]);

    const renderRadio = useCallback((user_id, role) => {
        const userData = filteredData.find(user => user.user_id === user_id);
        if (!userData) return null;
        return (
            <div className="custom-control custom-radio d-inline" key={`${user_id}-${role}`}>
                <input
                    type="radio"
                    className="custom-control-input"
                    id={`edRoleCheck-${user_id}-${role}`}
                    name={`userRole-${user_id}`}
                    checked={userData.user_role === role}
                    onChange={() => handleRadioChange(user_id, role)}
                />
                <label className="custom-control-label" htmlFor={`edRoleCheck-${user_id}-${role}`}></label>
            </div>
        );
    }, [filteredData, handleRadioChange]);

    const columns = useMemo(() => [
        {
            name: "Profile Pic",
            selector: row => <img className="rounded p-1" width={50} height={50} src={row.user_photo} />,
        },
        {
            name: "Name",
            selector: row => row.user_name,
            wrap: true
        },
        ...roles.map(role => ({
            name: role.role_name,
            cell: row => renderRadio(row.user_id, role.role_name),
        }))
    ], [roles, renderRadio]);

    const customStyles = {
        headRow: { style: { fontWeight: "bold", background: "#009687", color: "white", minHeight: "43px", borderRight: "1px solid #e0e0e0", borderLeft: "1px solid #edeeee" } },
        headCells: { style: { borderRight: "1px solid #e0e0e0", borderLeft: "1px solid #edeeee" } },
        cells: { style: { borderRight: "1px solid #e0e0e0", borderLeft: "1px solid #edeeee" } },
        rows: { style: { "&:nth-of-type(odd)": { backgroundColor: "#e8faf5" }, "&:nth-of-type(even)": { backgroundColor: "#006a693d" } } }
    };

    return (
        <div className="container-fluid">
            <h2 className="p-2">Manage Role</h2>
            <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
            <div className="card mb-4">
                <div className="card-body">
                    <DataTable
                        columns={columns}
                        data={filteredData}
                        selectableRowsHighlight
                        highlightOnHover
                        subHeader
                        fixedHeader
                        subHeaderComponent={
                            <input
                                type="text"
                                className="form-control w-25"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        }
                        customStyles={customStyles}
                    />
                </div>
            </div>
        </div>
    );
}

export default ManageRoles;
