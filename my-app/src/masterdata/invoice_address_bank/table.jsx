import { useDispatch } from "react-redux";
import DataTable from "react-data-table-component";
import http from "../../services/httpService"
import { addressBankActions } from "../../store/invoice_address_bank";

function InvoiceAddressBankTable({ filteredData, search, setSearch, onHanldeEdit, decoded }) {
    const dispatch = useDispatch();

    const postDelete = async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                dispatch(addressBankActions.deleteAddressBank(obj.id));
                // swal("Success!", response.data.message, "success");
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
    }

    const handleDelete = async (id) => {
        const confirmDelete = await swal({
            title: "Are you sure?",
            text: "Do you want to delete data?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        });

        if (confirmDelete) {
            postDelete(`/invoice_address_bank/${id}`, { id });
        }
    }

    const handleEdit = (id) => {
        onHanldeEdit(id);
    }

    const columns = [
        {
            name: "ID",
            selector: row => row.invoice_address_bank_id,
            sortable: true,
        },
        {
            name: "Tax Reg Address ",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.tax_reg_adrress}
                </div>
            ),
            sortable: true
        },
        {
            name: "Invoice Reg Address",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.invoice_reg_adrress}
                </div>
            ),
            sortable: true
        },
        {
            name: "Corporate Adrress",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.corporate_adrress}
                </div>
            ),
            sortable: true
        },
        {
            name: "Bank Detail",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.bank_detail}
                </div>
            ),
            sortable: true
        },
        {
            name: "Service Invoice",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.service_invoice}
                </div>
            ),
            sortable: true
        },
        {
            name: "SAC/HSN Code",
            selector: row => (
                <div style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 5, /* Limit to 3 lines */
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxHeight: '4.5em', /* Adjust based on font size */
                    lineHeight: '1.5em', /* Adjust to match line height */
                    whiteSpace: 'normal' /* Allows multiline text */
                }}>
                    {row.SAC_HSN_Code}
                </div>
            ),
            sortable: true
        },
        // {
        //     name: "Currency",
        //     selector: row => row.currency,
        //     sortable: true
        // },
        {
            name: "Service State",
            selector: row => row.service_state,
            sortable: true
        },
        {
            name: "CGST",
            selector: row => row.CGST,
            sortable: true
        },
        {
            name: "SGST",
            selector: row => row.SGST,
            sortable: true
        },
        {
            name: "IGST",
            selector: row => row.IGST,
            sortable: true
        },
        {
            name: "Action",
            cell: row => (
                <>
                    <a data-toggle="collapse" data-target="#edit-addressBank" className="btn btn-edit btn-xs mr-2" onClick={() => handleEdit(row.invoice_address_bank_id)}>
                        <i className="fa fa-pencil"></i>
                    </a>
                    {decoded && decoded.user_role === "Super Admin" && (
                        <a data-toggle="modal" data-target="#deleteData1" className="btn btn-delete btn-xs" onClick={() => handleDelete(row.invoice_address_bank_id)}>
                            <i className="fad fa-trash"></i>
                        </a>
                    )}
                </>
            )
        },
    ]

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
                            data={filteredData}
                            // pagination
                            fixedHeader
                            // fixedHeaderScrollHeight='450px'
                            // selectableRows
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
                    </div>
                </div>
            </div>
        </div>
    );
}
export default InvoiceAddressBankTable;