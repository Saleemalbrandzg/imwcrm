import React, { useEffect, useState } from "react";
import http from "../../services/httpService";

const MainLogo = () => {
  const [formData, setFormData] = useState({
    titlelogo: null,
    navlogo: null,
  });
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

  const [formErrors, setFormErrors] = useState({
    titlelogo: "",
    navlogo: "",
  });

  const handleLogoChange = (event, type) => {
    setFormData({ ...formData, [type]: event.target.files[0] });
    setFormErrors({ ...formErrors, [type]: "" }); // Clear error when file is selected
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.titlelogo) {
      setFormErrors({ ...formErrors, titlelogo: "Mini Logo is Required" });
    }
    if (!formData.navlogo) {
      setFormErrors({ ...formErrors, navlogo: "Logo is Required" });
    }
    // If both logos are selected, proceed with form submission
    if (formData.titlelogo && formData.navlogo) {
      const formDataToSend = new FormData();
      formDataToSend.append("titlelogo", formData.titlelogo);
      formDataToSend.append("navlogo", formData.navlogo);

      try {
        const response = await http.put("/logo", formDataToSend);
        if (response.status === 200) {
          // swal("Success!", response.data.message, "success");
          // setAlert({ visible: true, message: response.data.message, type: "success" });
          window.location.reload();
          // Clear file input fields after successful submission
          // setFormData({ title_logo: null, nav_logo: null });
        } else {
          // swal("Oops", response.data.message, "error");
          setAlert({ visible: true, message: response.data.message, type: "warning" });
        }
      } catch (ex) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({ visible: true, message: ex.response.data.message, type: "error" });
      }
    }
  };

  const fetchData = async () => {
    try {
      const response = await http.get("/logo");
      const logoData = response.data[0];
      setFormData({
        titlelogo: logoData.titlelogo,
        navlogo: logoData.navlogo
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="d-inline">
            <div className="row">
              <div className="col-6">
                <h2 className="p-2">Logo</h2>
              </div>
              <div className="col-6">
                {" "}
                <span>&nbsp;</span>{" "}
              </div>
            </div>
          </div>
          <img
            src="/src/assets/al-images/line.svg"
            width="100%"
            height="3px"
            className="separator mb-3"
            alt="Separator"
          />
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              <div className="row">
                <div className="col-12">
                  <form onSubmit={handleSubmit} encType="multipart/form-data">
                    <div className="form-row">
                      <div className="col-6">
                        <label>Logo</label>
                        <div className="input-group mb-3">
                          <div className="custom-file">
                            <input
                              className="custom-file-input"
                              id="navLogoInput"
                              type="file"
                              onChange={(e) =>
                                handleLogoChange(e, "navlogo")
                              }
                            />
                            <label
                              className="custom-file-label m-0"
                              htmlFor="navLogoInput"
                            >
                              Choose Photo
                            </label>
                          </div>
                        </div>
                        {formErrors.navlogo && (
                          <p className="text-danger">{formErrors.navlogo}</p>
                        )}
                      </div>
                      <div className="col-6">
                        <label>Mini Logo</label>
                        <div className="input-group mb-3">
                          <div className="custom-file">
                            <input
                              className="custom-file-input"
                              id="titleLogoInput"
                              type="file"
                              onChange={(e) =>
                                handleLogoChange(e, "titlelogo")
                              }
                            />
                            <label
                              className="custom-file-label m-0"
                              htmlFor="titleLogoInput"
                            >
                              Choose Photo
                            </label>
                          </div>
                        </div>
                        {formErrors.titlelogo && (
                          <p className="text-danger">
                            {formErrors.titlelogo}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="col-6">
                        <div className="form-group">
                          <label className="col-form-label">Preview</label>
                          {(formData.navlogo && typeof formData.navlogo === 'string') && (
                            <img
                              src={formData.navlogo}
                              alt="Logo Preview"
                              className="img-fluid form-control h-a"
                              style={{ height: "auto", width: "100%" }}
                            />
                          )}
                          {formData.navlogo instanceof File && (
                            <img
                              src={URL.createObjectURL(formData.navlogo)}
                              alt="Logo Preview"
                              className="img-fluid form-control h-a"
                              style={{ height: "auto", width: "100%" }}
                            />
                          )}
                        </div>
                      </div>

                      <div className="col-6">
                        <div className="form-group">
                          <label className="col-form-label">Preview</label>
                          {formData.titlelogo && typeof formData.titlelogo === 'string' && (
                            <img
                              src={formData.titlelogo}
                              alt="Logo Preview"
                              className="img-fluid form-control h-a"
                              style={{ height: "auto", width: "100%" }}
                            />
                          )}
                          {formData.titlelogo instanceof File && (
                            <img
                              src={URL.createObjectURL(formData.titlelogo)}
                              alt="Logo Preview"
                              className="img-fluid form-control h-a"
                              style={{ height: "auto", width: "100%" }}
                            />
                          )}

                        </div>
                      </div>
                      <div className="col-12 form-group">
                        {alert.visible && (
                          <div className={`alert alert-${alert.type === "success" ? "success" : "danger"} alert-dismissible fade show`} role="alert">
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
                        <button
                          type="submit"
                          className="float-right btn btn-primary btn-sm btn-multiple-state"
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
      </div>
    </div>
  );
};

export default MainLogo;
