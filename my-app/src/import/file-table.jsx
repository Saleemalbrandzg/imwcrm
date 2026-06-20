function FileArray(props) {
    // Conditionally apply a CSS class based on the highlight prop
    const rowClass = props.highlight ? "highlight-row" : "";

    const handleEdit = (id, index) => {
        props.onHandleEdit(id, index)
    }

    const handleDelete = (id, index) => {
        props.onHandleDelete(id, index)
    }

    return (
        <tr className={rowClass}>
            <td>{props.name}</td>
            <td>{props.country}</td>
            <td>{props.mobile}</td>
            <td>{props.email}</td>
            <td>
                <button className="btn btn-edit btn-xs" data-toggle="modal" data-target="#editPatient" onClick={() => handleEdit(props.ids, props.index)}>
                    <i className="fa fa-pencil"></i>
                </button>
                <button className="btn btn-delete btn-xs" data-toggle="modal" data-target="#deleteData1" onClick={() => handleDelete(props.ids, props.index)}>
                    <i className="fad fa-trash"></i>
                </button>
            </td>
        </tr>
    );
}

export default FileArray;
