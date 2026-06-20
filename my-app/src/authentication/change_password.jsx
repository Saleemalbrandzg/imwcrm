import React, { useState } from 'react';

const ChangePasswordForm = () => {
    // State for managing input values
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword1, setNewPassword1] = useState('');
    const [newPassword2, setNewPassword2] = useState('');

    // Handle form submission
    const handleSubmit = (event) => {
        event.preventDefault();
        // Handle form submission logic here, e.g., send to server
        console.log('Form submitted');
    };

    return (
        <div className="container-fluid">
            {/* Row 1 */}
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Change Password</h2>
                            </div>
                            <div className="col-6"> <span>&nbsp;</span> </div>
                        </div>
                    </div>
                    <img
                        src="src/assets/al-images/line.svg"
                        width="100%"
                        height="3px"
                        className="separator mb-3"
                        alt="Separator"
                    />
                </div>
            </div>
            {/* Row 1 Ends*/}
            {/* Change Password Row */}
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-row">
                                    <div className="form-group col-5 col-lg-3">
                                        <label className="pt-2" htmlFor="old-password">
                                            Old Password
                                        </label>
                                    </div>
                                    <div className="form-group col-7 col-lg-8">
                                        <input
                                            id="old-password"
                                            type="password"
                                            className="form-control"
                                            placeholder="Enter Old Password"
                                            value={oldPassword}
                                            onChange={(e) => setOldPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group col-5 col-lg-3">
                                        <label className="pt-2" htmlFor="new-password-1">
                                            New Password
                                        </label>
                                    </div>
                                    <div className="form-group col-7 col-lg-8">
                                        <input
                                            id="new-password-1"
                                            type="password"
                                            className="form-control"
                                            placeholder="Choose a new password"
                                            value={newPassword1}
                                            onChange={(e) => setNewPassword1(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group col-5 col-lg-3">
                                        <label className="pt-2" htmlFor="new-password-2">
                                            Re-type New Password
                                        </label>
                                    </div>
                                    <div className="form-group col-7 col-lg-8">
                                        <input
                                            id="new-password-2"
                                            type="password"
                                            className="form-control"
                                            placeholder="Re-type new password"
                                            value={newPassword2}
                                            onChange={(e) => setNewPassword2(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-row mt-1">
                                    <div className="form-group col-11">
                                        <button type="submit" className="mx-1 float-right btn btn-primary">
                                            Update
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            {/* Change Password Row Ends */}
        </div>
    );
};

export default ChangePasswordForm;
