import React from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { addFaqActions } from '../../store/addFaqSlice';
import swal from "sweetalert"; // Import SweetAlert

function AddFaqTable({ decoded, data, search, setSearch, onHanldeEdit }) {
    const dispatch = useDispatch();

    const postDelete = async (url, obj) => {
        try {
            const response = await http.deleteApi(url, obj);
            if (response.status === 200) {
                dispatch(addFaqActions.deleteAddFaq(obj.id));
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
    };

    const handleDelete = async (id) => {
        try {
            if (decoded && decoded.user_role === 'Hospital Coordinator') {
                swal("Error", "You do not have permission to delete data", "error");
                return;
            }

            const confirmDelete = await swal({
                title: "Are you sure?",
                text: "Do you want to delete data?",
                icon: "warning",
                buttons: true,
                dangerMode: true,
            });

            if (confirmDelete) {
                await postDelete(`/add_faq/${id}`, { id });
            }
        } catch (error) {
            // Handle any unexpected errors
            swal("Error", "An error occurred while deleting the data", "error");
        }
    };

    const handleEdit = (id) => {
        onHanldeEdit(id);
    };

    return (
        <div id="accordion">
            {data.map((ele, index) => {
                const dateCreated = ele.date_created ? new Date(ele.date_created) : null;
                const formattedDateCreated = dateCreated
                    ? `${dateCreated.getDate()}-${dateCreated.toLocaleString('default', { month: 'short' })}-${dateCreated.getFullYear()}`
                    : "";

                const dateModified = ele.date_modified ? new Date(ele.date_modified) : null;
                const formattedDateModified = dateModified
                    ? `${dateModified.getDate()}-${dateModified.toLocaleString('default', { month: 'short' })}-${dateModified.getFullYear()}`
                    : "";

                const showButtons = decoded && !["Medical Assistant", "Viewer"].includes(decoded.user_role);

                return (
                    <div className="card mb-3" key={index}>
                        <div className="card-body py-2 border">
                            <div className="align-self-center d-flex flex-row justify-content-between min-width-zero align-items-lg-center">
                                <p className="pl-3 card-text">
                                    Date Created <span className="text-muted">{formattedDateCreated}</span>
                                </p>
                                <p className="pr-3 card-text">
                                    Date Modified <span className="text-muted">{formattedDateModified}</span>
                                </p>
                            </div>
                            <button aria-controls={`collapse-${index}`} aria-expanded="false" className="btn btn-link collapsed" data-target={`#collapse-${index}`} data-toggle="collapse">
                                {ele.addfaq_question}
                            </button>
                            <div className="float-right">
                                {showButtons && (
                                    <>
                                        <button type="button" className="btn btn-edit mr-1" data-toggle="collapse" data-target="#edit-appointment" onClick={() => handleEdit(ele.addfaq_id)}>
                                            <i className="fa fa-pencil"></i>
                                        </button>
                                    </>
                                )}
                                {decoded && decoded.user_role === "Super Admin" && (
                                    <button type="button" className="btn btn-edit mr-2" onClick={() => handleDelete(ele.addfaq_id)}>
                                        <i className="fa fa-trash-alt"></i>
                                    </button>
                                )}
                            </div>
                            <div className="collapse" data-parent="#accordion" id={`collapse-${index}`}>
                                <div className="p-4" dangerouslySetInnerHTML={{ __html: ele.addfaq_answer }} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>

    );
}

export default AddFaqTable;
