import React from "react";
import http from "../services/httpService";
import { useDispatch } from "react-redux";
import { addFaqActions } from '../store/addFaqSlice';
import swal from "sweetalert"; // Import SweetAlert

function AddFaqDashboardTable({ data, search, setSearch, onHanldeEdit }) {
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
        <div className="row">
            <div className="col-12" id="accordion">
                {data.length > 0 && data.map((ele, index) => {
                    return (
                        <div className="card d-flex mb-3 p-4" key={index}>
                            <div className="d-flex flex-grow-1 min-width-zero" data-toggle="collapse" data-target="#collapseOne"
                                aria-expanded="true" aria-controls="collapseOne">
                                <button aria-controls="collapseOne" aria-expanded="false" className="btn btn-link collapsed" data-target={`#collapse-${index}`} data-toggle="collapse">{ele.addfaq_question}</button>
                            </div>
                            <div className="collapse" data-parent="#accordion" id={`collapse-${index}`}>
                                <div className="card-body accordion-content" dangerouslySetInnerHTML={{ __html: ele.addfaq_answer }} />
                            </div>
                        </div>
                    );
                }) }
            </div>
        </div>
    );
}
export default AddFaqDashboardTable;
