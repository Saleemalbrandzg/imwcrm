import React, { useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { doctorActions } from "../../store/doctor_profile";
import DataTable from "react-data-table-component";
import GeneratePDF from "./generatePDF";

function DoctorTable({ filteredData, search, setSearch, onHanldeEdit, decoded, hospital, company }) {
    const dispatch = useDispatch();

    // Function to handle PDF generation
    const handlePDF = async (rowData) => {
        try {
            const fndData = hospital.find(ele => ele.hospital_name === rowData.doctor_hospital);
            const selectedCompany = company[0];

            if (selectedCompany || fndData) {
                rowData = {
                    ...rowData,
                    hospital_id: fndData?.hospital_id || null,
                    company_name: selectedCompany?.company_name || null,
                    company_contact: selectedCompany?.company_contact || null,
                    company_whatsapp: selectedCompany?.company_whatsapp?.[0]?.whatsapp || null,
                    company_whatsapps: selectedCompany?.company_whatsapp || null,
                    company_address: selectedCompany?.company_address || null,
                    company_website: selectedCompany?.company_website || null,
                    company_email: selectedCompany?.company_email?.[0]?.email || null,
                };
            }
            const newTab = window.open('', '_blank');
            if (newTab) {
                // Generate the content using the separate function
                const content = GeneratePDF(rowData);

                // Write content to the new tab
                newTab.document.write(content);
                newTab.document.close();

                // Automatically trigger print (optional)
                setTimeout(() => {
                    newTab.print();
                }, 2000);
                // newTab.print();
            } else {
                swal("Oops", "Could not open a new tab. Please allow popups.", "error");
            }
        } catch (ex) {
            swal("Oops", "An error occurred", "error");
        }
    };

    // Function to handle delete
    const postDelete = async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                dispatch(doctorActions.deleteDoctor(obj.id));
                // swal("Success!", response.data.message, "success");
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
    }

    // Function to handle delete confirmation
    const handleDelete = async (id) => {
        const confirmDelete = await swal({
            title: "Are you sure?",
            text: "Do you want to delete data?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        });

        if (confirmDelete) {
            postDelete(`/doctor_profile/${id}`, { id });
        }
    }

    const handleEdit = (id) => {
        onHanldeEdit(id);
    }

    // Columns configuration for the DataTable
    const columns = [
        {
            name: "Doctor Name",
            selector: row => "Dr. " + row.doctor_name,
            sortable: true,
            wrap: true
        },
        {
            name: "Hospital",
            selector: row => row.doctor_hospital,
            sortable: true,
            wrap: true
        },
        {
            name: "Speciality",
            cell: row => row.doctor_speciality,
            sortable: true,
            wrap: true
        },
        {
            name: "Action",
            cell: row => (
                <>
                    <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handlePDF(row)}>
                        <i className="far fa-file-pdf"></i>
                    </a>
                    <a data-toggle="collapse" data-target="#edit-doctor" className="btn btn-edit btn-xs mr-1" onClick={() => handleEdit(row.doctor_id)}>
                        <i className="fa fa-pencil"></i>
                    </a>
                    {decoded && ["Super Admin"].includes(decoded.user_role) && (
                        <a data-toggle="modal" data-target="#deleteData1" className="btn btn-delete btn-xs" onClick={() => handleDelete(row.doctor_id)}>
                            <i className="fad fa-trash"></i>
                        </a>
                    )}
                </>
            )
        },
    ];

    // Custom styles for the DataTable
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
        <div className="row">
            <div className="col-12">
                <div className="card mb-4">
                    <div className="card-body">
                        <DataTable
                            columns={columns}
                            data={filteredData} // Using memoized filtered data
                            pagination
                            paginationPerPage={50} // Set default number of rows per page to 200
                            paginationRowsPerPageOptions={[50, 100, 200, 500]} // Allow the user to choose different pagination options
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
    );
}
export default DoctorTable;
