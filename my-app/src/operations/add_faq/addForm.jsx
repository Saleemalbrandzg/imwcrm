import React, { useState, useEffect, useMemo } from 'react';
import http from "../../services/httpService";
import { useDispatch } from "react-redux";
import { addFaqActions } from '../../store/addFaqSlice';
import Select from 'react-select';
import swal from "sweetalert"; // Import SweetAlert
import JoditEditor from 'jodit-react';

function AddFaqCollapse({ category, subCategory }) {
    const [formData, setFormData] = useState({
        addfaq_id: "",
        addfaq_question: "",
        addfaq_categories: "",
        addfaq_sub_catefgories: "",
        addfaq_answer: "",
        date_created: "",
        date_modified: ""
    });
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const dispatch = useDispatch();
    const [errorMsg, setErrors] = useState({});
    const [filteredSubCategOptions, setFilteredSubCategOptions] = useState([]);

    const generateNewId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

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

        // Filter sub-category options based on selected category
        const selectedSubCategory = subCategory.find(subCat => subCat.faq_name === selectedOption.value);

        if (selectedSubCategory) {
            const filteredOptions = selectedSubCategory.categories
                .sort((a, b) => a.category_name.localeCompare(b.category_name)) // Sort alphabetically by category_name
                .map(ele => ({
                    label: ele.category_name,
                    value: ele.category_name
                }));
            setFilteredSubCategOptions(filteredOptions);
        } else {
            // Handle the case where no matching sub-category is found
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

    const postData = async (url, obj) => {
        try {
            const response = await http.post(url, obj);
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(addFaqActions.addAddFaq(obj));
                // Collapse the form after successful submission
                // document.getElementById("appointment").classList.remove("show");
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
                const newId = generateNewId();
                const currentDate = new Date();
                const newFormData = {
                    ...formData,
                    addfaq_id: newId,
                    date_created: currentDate // Add current date to form data
                };
                await postData("/add_faq", newFormData);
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
        <div className="collapse" id="appointment">
            <div className="row">
                <div className="col-12">
                    <div className="card mb-4">
                        <div className="card-body">
                            <div className="row">
                                <div className="col-10 mb-3">
                                    <h3>Add F.A.Q</h3>
                                </div>
                                <div className="col-2">
                                    <button
                                        type="button"
                                        className="close"
                                        aria-label="Close"
                                        data-target="#appointment"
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
                                    <button className="btn btn-primary btn-sm float-right btn-multiple-state" onClick={handleSubmit}>Submit</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AddFaqCollapse;
