import DataTable from "react-data-table-component"

const SMSTable = ({ filteredData, search, setSearch, onHanldeEdit }) => {
    const columns = [
        {
            name: "Template Name",
            selector: row => row.smstemplate_subject,
            sortable: true,
        },
        {
            name: "Date Created ",
            selector: row => {
                const dateTime = new Date(row.smstemplate_date);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                return `${formattedDate}`;
            },
            sortable: true
        },
        {
            name: "Date Modified ",
            selector: row => {
                const dateTime = new Date(row.date_modified);
                const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
                return `${formattedDate}`;
            },
            sortable: true
        },
        {
            name: "Action",
            cell: row => (
                <>
                    <a data-toggle="collapse" data-target="#smsTemplate-1" className="btn btn-edit btn-xs" onClick={() => handleEdit(row.smstemplate_id)}><i className="fa fa-pencil"></i></a>
                </>
            )
        },
    ]

    const handleEdit = (id) => {
        onHanldeEdit(id)
    }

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
        <div className="col-12">
            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="mb-4">Templates</h5>
                    <DataTable
                        columns={columns}
                        data={filteredData}
                        pagination
                        fixedHeader
                        fixedHeaderScrollHeight='450px'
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
    );
}
export default SMSTable;