import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { reltnActions } from "../../store/relationSlice";

function RelationEditCollapse({ data, relation_id }) {
  const [relation_name, setRelationName] = useState("");
  const dispatch = useDispatch();
  const [errorMsg, setErrors] = useState({});
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const findIndex =
    relation_id && data.findIndex((ele) => ele.relation_id === relation_id);

  const relation = data[findIndex];

  useEffect(() => {
    if (relation) {
      setRelationName(relation.relation_name);
    }
  }, [relation]);

  const putData = async (url, obj) => {
    try {
      const response = await http.put(url, obj);

      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        dispatch(
          reltnActions.updateRelation({
            relation_id: relation.relation_id,
            relation_name: obj.relation_name,
          })
        );
        // Collapse the form after successful submission
        // document.getElementById("edit-relation").classList.remove("show");
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({ visible: true, message: ex.response.data.message, type: "error" });
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let errors = validateAll();
    if (isValid(errors)) {
      putData(`/relation/${relation.relation_id}`, { relation_name });
    } else {
      setErrors(errors);
    }
  };

  const isValid = (error) => {
    let keys = Object.keys(error);
    let count = keys.reduce((acc, curr) => (error[curr] ? acc + 1 : acc), 0);
    return count === 0;
  };

  const validateAll = () => {
    let errors = {};
    errors.relation_name = handleRelation(relation_name);
    return errors;
  };

  const handleRelation = (relation_name) => {
    if (!relation_name.trim()) {
      return "Relation Name is Required";
    }
    else if (relation_name.length > 50) {
      return "Relation Name should be less than 50 characters";
    }
    else if (!/^[A-Z][a-z]*(\s?-?\s?[A-Z][a-z]*)*$/.test(relation_name)) {
      return "Relation Name should start with a capital letter and contain only letters, spaces, and hyphens. For example, 'Sister - In - Law'.";
    }
    return ""; // No error
  };

  const handleFocusValidation = (e) => {
    const { name, value } = e.target;
    let error = "";

    switch (name) {
      case "relation_name":
        error = handleRelation(value);
        setErrors({ ...errorMsg, relation_name: error });
        break;
      default:
        break;
    }
  };

  return (
    <div className="collapse" id="edit-relation">
      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              <h4 className="d-inline-block mb-3"></h4>
              <button
                type="button"
                className="close"
                aria-label="Close"
                data-target="#edit-relation"
                data-toggle="collapse"
                aria-expanded="true"
              >
                <span aria-hidden="true">&times;</span>
              </button>
              {/* <div className="separator mb-3"></div> */}

              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="col-sm-12 col-lg-6 form-group">
                    <label htmlFor="">Relation Name</label>
                    <input
                      type="text"
                      name="relation_name"
                      className="form-control"
                      placeholder=""
                      value={relation_name}
                      onChange={(e) => setRelationName(e.target.value)}
                      onBlur={handleFocusValidation}
                      disabled={relation_name === 'Self'}
                      maxLength={50}
                    />
                    {errorMsg.relation_name && (
                      <span className="text-danger">
                        {errorMsg.relation_name}
                      </span>
                    )}
                    {alert.visible && (
                      <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show mt-2`} role="alert">
                        <strong className="mr-1">
                          {alert.type === "success" ? (
                            <>
                              <i className="fas fa-check-circle"></i> Success!
                            </>
                          ) : (
                            <>
                              <i class="fas fa-exclamation-circle"></i> Error!
                            </>
                          )}
                        </strong> {alert.message}
                        <button type="button" className="close" data-dismiss="alert" aria-label="Close" onClick={() => setAlert({ ...alert, visible: false })}>
                          <span aria-hidden="true">&times;</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="col-sm-12 col-lg-6 form-group mt-lg-4">
                    <button
                      type="submit"
                      className="btn btn-primary btn-md btn-multiple-state"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RelationEditCollapse;
