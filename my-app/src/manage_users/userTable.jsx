import { Link, useNavigate } from "react-router-dom";
import http from "../services/httpService"

function UserTable(props) {
    const navigate = useNavigate();
    const handleView = (index) => {
        navigate(`/view_profile/${index}`)
    }
    const handleEdit = (index) => {
        navigate(`/edit_users/${index}`)
    }
    const deleteData = async (url, obj) => {
        try {
            let response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                swal("Good job!", response.data.message, "success");
                navigate("/users");
            } else if (response.status === 400) {
                swal("Oops", response.data.message, "error");
            }
        } catch (ex) {
            if (ex.response && ex.response.status === 400) {
                swal("Oops", ex.response.data.message, "error");
            }
        }
    }
    const handleDelete = (index) => {
        deleteData(`/deleteUser/${index}`)
    }
    return (
        <tr>
            <td><img src={props.user_photo} alt="" className="rounded" style={{ width: '50px' }} /></td>
            <td>{props.user_name}</td>
            <td>{props.user_role}</td>
            <td><span className="badge status-leave">{props.user_account}</span></td>
            <td><span className="badge status-leave">{props.user_access}</span></td>
            <td>
                <a className="btn btn-view btn-xs" onClick={() => handleView(props.index)}><i className="fad fa-eye"></i></a>
                <a onClick={() => handleEdit(props.index)} className="btn btn-edit btn-xs"><i className="fa fa-pencil"></i></a>
                <a onClick={() => handleDelete(props.index)} data-toggle="modal" data-target="#deleteUserModal" className="btn btn-delete btn-xs"><i className="fad fa-trash"></i></a>
            </td>
        </tr>
    )
}
export default UserTable;