// export default ImportFile;
import { useEffect, useState } from "react";
import GeneratePDF from "./generatePDF";

function ImportFile(props) {
    const [file, setFile] = useState(null);
    const [error, setError] = useState(''); // State to store error message

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setError('');
        } else {
            setFile(null);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (file) {
            props.setIsSubmitting(true); // disable button
            props.setLoading(true)
            const formData = new FormData();
            formData.append('file', file);
            props.onHandleSubmit(formData);
            setFile(null); // Clear the file state

            // Reset the file input value to allow re-selection of the same file
            document.getElementById('file').value = '';
        } else {
            // Show error when no file is selected
            setError('No file selected! Please select a file to import.');
        }
    };

    const handleClick = async () => {
        try {
            const newTab = window.open('', '_blank');
            if (newTab) {
                // Generate the content using the separate function
                const content = GeneratePDF();

                // Write content to the new tab
                newTab.document.write(content);
                newTab.document.close();

                // Automatically trigger print (optional)
                newTab.print();
            } else {
                swal("Oops", "Could not open a new tab. Please allow popups.", "error");
            }
        } catch (ex) {
            swal("Oops", "An error occurred", "error");
        }
    };

    return (
        <>
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-3">
                                <h2 className="p-2">Imports</h2>
                            </div>
                            <div className="col-9">
                                <a href="../public/templates/import_template.xlsx" className="btn btn-primary btn-sm float-right btn-multiple-state" type="button">
                                    <i className="fal fa-download"></i> Download Template
                                </a>
                            </div>
                        </div>
                    </div>
                    <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="Separator" />
                </div>
            </div>

            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <h5 className="card-title">Import Leads</h5>
                            <a href="" className="" type="button" onClick={() => handleClick()}><i className="far fa-file-pdf mr-1"></i>Click here to View Guidelines</a>
                            <hr />
                            {/* <div className="col-sm-12 col-lg-8 offset-lg-2">
                                <div className="form-row">
                                    <div className="col-12 mb-3"> */}
                            <form>
                                <div className="form-row">
                                    <div className="col-12 form-group">
                                        <div className="input-group">
                                            <div className="custom-file">
                                                <input
                                                    className="custom-file-input"
                                                    id="file"
                                                    type="file"
                                                    name="file"
                                                    accept=".xlsx"
                                                    onChange={handleFileChange}
                                                />
                                                <label className="custom-file-label m-0" htmlFor="file">
                                                    {file ? file.name : '.xlsx'}
                                                </label>
                                            </div>
                                            <div className="input-group-append">
                                                <a
                                                    href=""
                                                    onClick={handleSubmit}
                                                    className={`btn btn-primary default ${props.isSubmitting ? 'disabled' : ''}`}
                                                    style={{ pointerEvents: props.isSubmitting ? 'none' : 'auto' }}
                                                >
                                                    {props.loading ? (
                                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                    ) : (
                                                        <>Import Data <i className="fal fa-file-import"></i></>
                                                    )}
                                                </a>
                                            </div>
                                        </div>
                                        {error && (
                                            <div className="text-danger mt-2">{error}</div>
                                        )}
                                    </div>
                                    <div className="col-12 form-group">
                                        {props.status === 'success' && (
                                            <div className="alert alert-success alert-dismissible" role="alert">
                                                {props.badge}
                                                <button type="button" className="close text-dark" aria-label="Close" onClick={props.onClearStatus}>
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                            </div>
                                        )}
                                        {props.status === 'error' && (
                                            <div className="alert alert-danger alert-dismissible" role="alert">
                                                {props.badge}
                                                <button type="button" className="close text-dark" aria-label="Close" onClick={props.onClearStatus}>
                                                    <span aria-hidden="true">&times;</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>


                </div>
            </div>
        </>
    );
}

export default ImportFile;

