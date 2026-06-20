function SMSTest({ sms_mobile, sms_paragraph, handleChange, handleSubmit, loading, alert }) {
    return (
        <div className="col-12">
            <div className="card mb-4">
                <div className="card-body">
                    <h5 className="mb-4 ml-n1">Send a Test</h5>
                    <div className="form-row">
                        <div className="form-group col-4 col-lg-2">
                            <label className="pt-2" htmlFor="name">Enter Number</label>
                        </div>
                        <div className="form-group col-8 col-lg-4">
                            <div className="input-group mb-2">
                                <div className="input-group-prepend">
                                    <button className="btn btn-outline-primary" type="button">+91</button>
                                </div>
                                <input
                                    type="text"
                                    name="sms_mobile"
                                    className="form-control"
                                    value={sms_mobile}
                                    onChange={(e) => {
                                        const value = e.target.value;

                                        // Use a regular expression to match only positive numbers and limit to 10 digits
                                        if (/^\d{0,10}$/.test(value)) {
                                            handleChange(e);
                                        }
                                    }}
                                    required
                                />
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
                    </div>

                    {/* <div className="form-row">
                        <div className="form-group col-4 col-lg-2">
                            <label className="pt-2" htmlFor="sender">Message</label>
                        </div>
                        <div className="form-group col-8 col-lg-4">
                            <textarea
                                className="form-control"
                                rows="4" cols="100"
                                name="sms_paragraph"
                                value={sms_paragraph}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Allow input only if length is less than or equal to 40 characters
                                    if (value.length <= 300) {
                                        handleChange(e);
                                    }
                                }}
                            />
                        </div>
                    </div> */}

                    <div className="form-row">
                        <div className="form-group col-4 col-lg-2"></div>
                        <div className="form-group col-8 col-lg-4">
                            <div className="form-row float-right">
                                <button className="btn btn-primary btn-multiple-state" onClick={handleSubmit}>
                                    {loading ? <span className="spinner-border spinner-border-sm"></span> : "Send SMS"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default SMSTest