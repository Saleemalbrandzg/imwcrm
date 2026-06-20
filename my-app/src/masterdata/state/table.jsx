import React, { useMemo, useCallback } from "react";
import { useDispatch } from "react-redux";
import DataTable from "react-data-table-component";
import http from "../../services/httpService";
import { countryActions } from "../../store/countrySlice";

function StateTable({ filteredData, search, setSearch, onHanldeEdit, decoded }) {
    const dispatch = useDispatch();

    // Memoized postDelete function to avoid unnecessary re-creations
    const postDelete = useCallback(async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                dispatch(countryActions.deletestate(obj.id));
            } else if (response.status === 400) {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 500) {
                swal("Oops", ex.response.data.message, "error");
            } else {
                swal("Error", "An error occurred while deleting the data", "error");
            }
        }
    }, [dispatch]);

    // Memoized handleDelete function
    const handleDelete = useCallback(
        async (id) => {
            try {
                const confirmDelete = await swal({
                    title: "Are you sure?",
                    text: "Do you want to delete data?",
                    icon: "warning",
                    buttons: true,
                    dangerMode: true,
                });

                if (confirmDelete) {
                    await postDelete(`/state/${id}`, { id });
                }
            } catch (error) {
                swal("Error", "An error occurred while deleting the data", "error");
            }
        },
        [postDelete]
    );

    // Memoized handleEdit function
    const handleEdit = useCallback(
        (id) => {
            onHanldeEdit(id);
        },
        [onHanldeEdit]
    );

    // Memoized columns to prevent re-creation on every render
    const columns = useMemo(
        () => [
            {
                name: "State ID",
                selector: (row) => row.state_id || "",
                sortable: true,
            },
            {
                name: "Country ",
                selector: (row) => row.country_name || "",
                sortable: true,
            },
            {
                name: "State",
                selector: (row) => row.state_name || "",
                sortable: true,
            },
            {
                name: "Action",
                cell: (row) => (
                    <>
                        <a
                            data-toggle="collapse"
                            data-target="#edit-state"
                            className="btn btn-edit btn-xs mr-2"
                            onClick={() => handleEdit(row.state_id)}
                        >
                            <i className="fa fa-pencil"></i>
                        </a>
                        {decoded && decoded.user_role === "Super Admin" && (
                            <a
                                data-toggle="modal"
                                data-target="#deleteData1"
                                className="btn btn-delete btn-xs"
                                onClick={() => handleDelete(row.state_id)}
                            >
                                <i className="fad fa-trash"></i>
                            </a>
                        )}
                    </>
                ),
            },
        ],
        [decoded, handleDelete, handleEdit]
    );

    const customStyles = useMemo(
        () => ({
            headRow: {
                style: {
                    fontWeight: "bold",
                    backgroundImage: "linear-gradient(to right, #009687 51%, #104099 100%)",
                    color: "white",
                    minHeight: "43px",
                    borderBottomWidth: "0px",
                },
            },
            headCells: {
                style: {
                    "&:last-child": {
                        width: "150px !important",
                        maxWidth: "150px !important",
                        minWidth: "150px !important",
                        textAlign: "center !important",
                        justifyContent: "center !important",
                    },
                    borderRight: "1px solid #e0e0e0",
                    borderLeft: "1px solid #edeeee",
                },
            },
            cells: {
                style: {
                    "&:last-child": {
                        width: "150px !important",
                        maxWidth: "150px !important",
                        minWidth: "150px !important",
                        textAlign: "center !important",
                        justifyContent: "center !important",
                    },
                    borderRight: "1px solid #e0e0e0",
                    borderLeft: "1px solid #edeeee",
                },
            },
            rows: {
                style: {
                    "&:nth-of-type(odd)": {
                        backgroundColor: "#e8faf5",
                    },
                    "&:nth-of-type(even)": {
                        backgroundColor: "#006a693d",
                    },
                },
            },
        }),
        []
    );

    return (
        <div className="row">
            <div className="col-12">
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
        </div>
    );
}

export default StateTable;
