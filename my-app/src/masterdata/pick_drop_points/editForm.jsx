import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import { pickActions } from "../../store/pick_drop_points"

function PickEditCollpase({ data, pickdrop_id }) {
    const [points, setPoints] = useState("");
    const [gps_location, setGPS] = useState("");
    const [address, setAddress] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});

    const findIndex = pickdrop_id && data.findIndex((ele) => ele.pickdrop_id === pickdrop_id);

    const pick = data[findIndex];

    useEffect(() => {
        if (pick) {
            setPoints(pick.points);
            setGPS(pick.gps_location);
            setAddress(pick.address); // Populate the address
        }
    }, [pick]);

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj);

            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(pickActions.updatePick({ pickdrop_id: pick.pickdrop_id, points: obj.points, gps_location: obj.gps_location, address: obj.address }));
                // Collapse the form after successful submission
                // document.getElementById("edit-pick").classList.remove("show");
            } else if (response.status === 400) {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", "Duplicate Points not allowed", "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let errors = validateAll();
        if (isValid(errors)) {
            putData(`/pick/${pick.pickdrop_id}`, { points, gps_location, address });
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
        errors.points = handlePoints(points);
        errors.gps_location = handleGPS(gps_location);
        return errors;
    };

    const handlePoints = (points) => {
        if (!points) {
            return "Points is Required";
        }
    };

    const handleGPS = (gps_location) => {
        if (!gps_location) {
            return "Gps Location is Required";
        }
    };

    const handleFocusValidation = (e) => {
        const { name, value } = e.target;
        let error = "";

        switch (name) {
            case "points":
                error = handlePoints(value);
                setErrors({ ...errorMsg, points: error });
                break;
            case "gps_location":
                error = handleGPS(value);
                setErrors({ ...errorMsg, gps_location: error });
                break;
            default:
                break;
        }
    };

    return (
        <div className="collapse" id="edit-pick">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#edit-pick" data-toggle="collapse" aria-expanded="true">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            {/* <div className="separator mb-3"></div> */}
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>Points</label>
                                        <input
                                            type="text"
                                            name="points"
                                            value={points}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setPoints(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.points && <span className="text-danger">{errorMsg.points}</span>}
                                    </div>

                                    <div className="col-sm-12 col-lg-6 form-group">
                                        <label>GPS</label>
                                        <input
                                            type="text"
                                            name="gps_location"
                                            value={gps_location}
                                            className="form-control"
                                            placeholder=""
                                            onChange={(e) => setGPS(e.target.value)}
                                            onBlur={handleFocusValidation}
                                        />
                                        {errorMsg.gps_location && <span className="text-danger">{errorMsg.gps_location}</span>}
                                    </div>

                                    <div className="col-12 form-group">
                                        <label>Address</label>
                                        <textarea
                                            id="address"
                                            name="address"
                                            value={address}
                                            className="form-control"
                                            placeholder=""
                                            rows="4" // Adjust the number of rows based on your needs
                                            onChange={(e) => setAddress(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-12 form-group">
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
                                </div>

                                <div className="form-row">
                                    <div className="col-12">
                                        <button className="float-right btn btn-primary btn-md btn-multiple-state" type="submit">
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
export default PickEditCollpase;
