import { useEffect, useState } from 'react';

function VideoLink({ alert, setAlert, decoded, patient, onHandleSubmit, loading6, }) {
    const [formData, setFormData] = useState({
        patient_id: patient?.patient_id || '',
        videoLink: patient?.videoLink || '',
    });

    const [errorMsg, setErrors] = useState("");

    useEffect(() => {
        if (patient) {
            setFormData({
                patient_id: patient.patient_id || '',
                videoLink: patient.videoLink || '',
            });
        }
    }, [patient]);

    // ✅ Validation (not required, but if entered then must be valid Google Drive link)
    const validateLink = (link) => {
        if (!link) return ""; // not required → no error
        const urlPattern = /^(https?:\/\/)?(www\.)?(drive\.google\.com)\/.+$/;
        if (!urlPattern.test(link)) {
            return "Please enter a valid Google Drive video link";
        }
        return "";
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        setErrors(""); // clear error while typing
    };

    const handleBlur = (e) => {
        const { value } = e.target;
        let error = validateLink(value);
        setErrors(error);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        let error = validateLink(formData.videoLink);
        if (error) {
            setErrors(error);
            return;
        }
        const contact = "videoLink";
        onHandleSubmit(formData, contact);
    };

    return (
        <div>
            <h5 className="py-0 d-inline-block">Video Link</h5>
            {/* Collapser button */}
            <a
                href="#"
                data-toggle="collapse"
                data-target="#video-link-collapse"
                aria-expanded="false"
                aria-controls="video-link-collapse"
                className="float-right rotate-chevron btn btn-view"
            >
                <i className="fal fa-chevron-down"></i>
            </a>
            <hr />

            {/* Collapsed content */}
            <div id="video-link-collapse" className="collapse">
                <div className="row">
                    <div className="col-sm-12">
                        <input
                            type="text"
                            className="form-control"
                            name="videoLink"
                            placeholder="Paste Google Drive video link here"
                            value={formData.videoLink}
                            onChange={handleChange}
                            onBlur={handleBlur}
                        />
                        {errorMsg && <span className="text-danger">{errorMsg}</span>}
                    </div>

                    <div className="col-sm-12 mb-2 mt-2">
                        {alert.visible && (
                            <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show`} role="alert">
                                <strong>
                                    {alert.type === "success" ? (
                                        <><i className="fas fa-check-circle"></i> Success!</>
                                    ) : (
                                        <><i className="fas fa-exclamation-circle"></i> Error!</>
                                    )}
                                </strong> {alert.message}
                                <button
                                    type="button"
                                    className="close"
                                    data-dismiss="alert"
                                    aria-label="Close"
                                    onClick={() => setAlert({ ...alert, visible: false })}
                                >
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="col-sm-12">
                        <button
                            className="btn btn-primary btn-md float-right btn-multiple-state"
                            onClick={handleSubmit}
                        >
                            {loading6 ? <span className="spinner-border spinner-border-sm"></span> : 'Update'}
                        </button>
                    </div>
                </div>
                <hr />
            </div>
        </div>
    );
}

export default VideoLink;
