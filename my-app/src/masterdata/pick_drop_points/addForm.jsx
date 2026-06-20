import React, { useEffect, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { pickActions } from "../../store/pick_drop_points"

function PickCollapse({ data }) {
    const [points, setPoints] = useState("");
    const [gps_location, setGPS] = useState("");
    const [address, setAddress] = useState("");
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const [errorMsg, setErrors] = useState({});
    const dispatch = useDispatch();

    const generatePickId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(pickActions.addPick({ pickdrop_id: obj.pickdrop_id, points: obj.points, gps_location: obj.gps_location, address: obj.address }));
                setPoints('');
                setGPS('');
                setAddress('');
                // Collapse the form after successful submission
                // document.getElementById("pick").classList.remove("show");
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newPickId = generatePickId();
        let errors = validateAll();
        if (isValid(errors)) {
            try {
                postData("/pick", { points, gps_location, pickdrop_id: newPickId, address });
            } catch (error) {
                swal("Error", "Failed to submit form. Please try again later.", "error");
            }
        } else {
            setErrors(errors);
        }
    }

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
        <div className="collapse" id="pick">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h4 className="d-inline-block mb-3"></h4>
                            <button type="button" className="close" aria-label="Close" data-target="#pick" data-toggle="collapse" aria-expanded="true">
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
                                        <button className="float-right btn btn-primary btn-sm btn-multiple-state" type="submit">
                                            Submit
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

export default PickCollapse;
