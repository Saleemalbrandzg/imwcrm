import React, { useEffect, useMemo, useState } from "react";
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { addFaqActions } from '../../store/addFaqSlice';
import Select from 'react-select';
import swal from "sweetalert"; // Import SweetAlert
import JoditEditor from 'jodit-react';

function AddFaqEditCollapse({ onHandleSubmit, data1, addfaq_id, category, subCategory }) {
    const [formData, setFormData] = useState({
        addfaq_id: "",
        addfaq_question: "",
        addfaq_categories: "",
        addfaq_sub_catefgories: "",
        addfaq_answer: "",
        date_created: "",
        date_modified: ""
    });
    const [filteredSubCategOptions, setFilteredSubCategOptions] = useState([]);
    const [errorMsg, setErrors] = useState({});
    // const [editorData, setEditorData] = useState("");

    const index = addfaq_id ? data1.findIndex((ele) => ele.addfaq_id === addfaq_id) : -1;
    const addFaq = index !== -1 ? data1[index] : null;
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    useEffect(() => {
        if (addfaq_id) {
            // Initialize form data with default values or values from props
            const initialFormData = {
                addfaq_id: addFaq.addfaq_id || "",
                addfaq_question: addFaq.addfaq_question || "",
                addfaq_categories: addFaq.addfaq_categories || "",
                addfaq_sub_catefgories: addFaq.addfaq_sub_catefgories || "",
                addfaq_answer: addFaq.addfaq_answer || "",
                date_created: addFaq.date_created || "",
                date_modified: addFaq.date_modified || "",
            };
            setFormData(initialFormData);

            // Prepopulate sub-category options
            const filteredOptions = subCategory.find(subCat => subCat.faq_name === addFaq.addfaq_categories)
                ?.categories.map(ele => ({
                    label: ele.category_name,
                    value: ele.category_name
                })) || [];
            setFilteredSubCategOptions(filteredOptions);

            // // Set CKEditor data
            // if (addFaq.addfaq_answer) {
            //     setEditorData(addFaq.addfaq_answer);
            // }
        }
    }, [addfaq_id]);

    const config = useMemo(() => ({
        readonly: false, // all options from https://xdsoft.net/jodit/docs/
        height: 400, // Set the height for the editor
        toolbarSticky: false, // Optional: to control toolbar behavior
        statusbar: false, // Disable the status bar directly via config
        placeholder: '',
        enter: 'DIV',
    }), []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: "", // Clear error on change
        }));
    };

    const handleCategorySelect = (selectedOption) => {
        setFormData({ ...formData, addfaq_categories: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "addfaq_categories": "", // Clear error on change
        }));

        // Find the selected sub-category object based on the selected category
        const selectedSubCategory = subCategory.find(subCat => subCat.faq_name === selectedOption.value);

        if (selectedSubCategory) {
            // Sort categories alphabetically and map to the required format
            const filteredOptions = selectedSubCategory.categories
                .sort((a, b) => a.category_name.localeCompare(b.category_name)) // Sort alphabetically by category_name
                .map(ele => ({
                    label: ele.category_name,
                    value: ele.category_name
                }));
            setFilteredSubCategOptions(filteredOptions);
        } else {
            // Handle case where no matching sub-category is found
            setFilteredSubCategOptions([]);
        }
    };


    const categOptions = category
        .sort((a, b) => a.faq_name.localeCompare(b.faq_name))
        .map(ele => ({
            label: ele.faq_name,
            value: ele.faq_name
        }));

    const handleSubCategSelect = (selectedOption) => {
        setFormData({ ...formData, addfaq_sub_catefgories: selectedOption.value });
        setErrors((prevErrors) => ({
            ...prevErrors,
            "addfaq_sub_catefgories": "", // Clear error on change
        }));
    };

    const validateForm = () => {
        let errors = {};
        let isValid = true;

        if (!formData.addfaq_question) {
            errors.addfaq_question = "Question is Required";
            isValid = false;
        }

        if (!formData.addfaq_categories) {
            errors.addfaq_categories = "Select Categories";
            isValid = false;
        }

        if (!formData.addfaq_sub_catefgories) {
            errors.addfaq_sub_catefgories = "Select Sub-Categories";
            isValid = false;
        }

        if (!formData.addfaq_answer) {
            errors.addfaq_answer = "Answer is Required";
            isValid = false;
        }

        setErrors(errors);
        return isValid;
    };

    const putData = async (url, obj) => {
        try {
            const response = await http.put(url, obj)
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(addFaqActions.updateAddFaq(obj));
                setUpdated(true);
                // Collapse the form after successful submission
                // document.getElementById("edit-appointment").classList.remove("show");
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
        if (validateForm()) {
            try {
                const currentDate = new Date();
                const newFormData = {
                    ...formData,
                    date_modified: currentDate,
                    // addfaq_answer: editorData
                };
                putData(`/add_faq/${addfaq_id}`, newFormData)
            } catch (error) {
                // swal("Error", "Failed to submit form. Please try again later.", "error");
                setAlert({ visible: true, message: "Failed to submit form. Please try again later.", type: "error" });
            }
        } else {
            console.log("Failed to submit form. Please try again later");
        }
    }

    const customStyles1 = {
        control: (provided) => ({
            ...provided,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menu: (provided) => ({
            ...provided,
            marginTop: 0,
            borderRadius: 0,
            border: '1px solid #ccc',
            boxShadow: 'none',
        }),
        menuList: (provided) => ({
            ...provided,
            padding: 0,
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isFocused ? '#009788' : '#fff',
            color: '#333',
        }),
    };

    return (
        <div className="collapse" id="edit-appointment">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <div className="row">
                                <div className="col-10 mb-3">
                                    <h3>Edit F.A.Q</h3>
                                </div>
                                <div className="col-2">
                                    <button
                                        type="button"
                                        className="close"
                                        aria-label="Close"
                                        data-target="#edit-appointment"
                                        data-toggle="collapse"
                                        aria-expanded="true"
                                    >
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                </div>
                            </div>
                            <hr />
                            <div className="form-row">
                                <div className="col-lg-4 col-sm-12 form-group">
                                    <label htmlFor="addfaq_question">Question</label>
                                    <textarea
                                        id="addfaq_question"
                                        className="form-control"
                                        value={formData.addfaq_question}
                                        name="addfaq_question"
                                        rows="1"
                                        onChange={handleChange}
                                    />
                                    {errorMsg.addfaq_question && <span className="text-danger">{errorMsg.addfaq_question}</span>}
                                </div>
                                <div className="col-lg-4 col-sm-12 form-group">
                                    <label htmlFor="addfaq_categories">Select Categories</label>
                                    <Select
                                        styles={customStyles1}
                                        options={categOptions}
                                        value={categOptions.find(option => option.value === formData.addfaq_categories)}
                                        onChange={handleCategorySelect}
                                        menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                        menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                    />
                                    {errorMsg.addfaq_categories && <span className="text-danger">{errorMsg.addfaq_categories}</span>}
                                </div>
                                <div className="col-lg-4 col-sm-12 form-group">
                                    <label htmlFor="addfaq_sub_catefgories">Select Sub-Categories</label>
                                    <Select
                                        styles={customStyles1}
                                        options={filteredSubCategOptions}
                                        value={filteredSubCategOptions.find(option => option.value === formData.addfaq_sub_catefgories)}
                                        onChange={handleSubCategSelect}
                                        menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                        menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                    />
                                    {errorMsg.addfaq_sub_catefgories && <span className="text-danger">{errorMsg.addfaq_sub_catefgories}</span>}
                                </div>
                            </div>
                            <hr />
                            <div className="form-row">
                                <div className="col-12 form-group">
                                    {/* <CKEditor
                                        editor={ClassicEditor}
                                        data={editorData} // Use editorData state here
                                        onChange={(event, editor) => {
                                            const data = editor.getData();
                                            setEditorData(data); // Update editorData state
                                        }}
                                    /> */}

                                    <JoditEditor
                                        value={formData.addfaq_answer} // Use formData state for paragraph content
                                        config={config}
                                        tabIndex={1} // tabIndex of textarea
                                        onBlur={newContent => setFormData({ ...formData, addfaq_answer: newContent })} // Update state on blur
                                        onChange={(content) => {
                                            setFormData({ ...formData, addfaq_answer: content });
                                            setErrors((prevErrors) => ({
                                                ...prevErrors,
                                                addfaq_answer: "", // Clear error on change
                                            }));
                                        }}
                                    />
                                    {errorMsg.addfaq_answer && <span className="text-danger">{errorMsg.addfaq_answer}</span>}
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

                                <div className="col-12">
                                    <button className="btn btn-primary btn-md float-right mt-1 btn-multiple-state" onClick={handleSubmit}>Update</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddFaqEditCollapse;
