import React, { useState } from "react";
import { useDispatch } from "react-redux";
import http from "../../services/httpService";
import Select from 'react-select';
import { categoriesActions } from "../../store/faq-categories";
import { Formik, Field, FieldArray, ErrorMessage } from "formik";
import * as yup from "yup";

const validationSchema = yup.object().shape({
    faq_name: yup.string().required("Select FAQ-Menu"),
    categories: yup.array().of(
        yup.object().shape({
            category_name: yup.string()
                .required("Category Name is Required")
                .matches(/^[A-Z][a-z]*(?:\s[A-Z][a-z]*)*(?:\s&\s[A-Z][a-z]*)*$/, "Category_name should start with a capital letter and contain only letters and spaces.")
                .max(50, "Category Name should be less than 50 characters") // Add character limit validation
        })
    ).min(1, "At least One Category is Required")
});

function CategCollapse({ faq, data }) {
    const [errorMsg, setErrorMsg] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateNewCategId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    const postData = async (values, resetForm) => {
        const { faq_name, categories } = values;
        const newCategId = generateNewCategId();
        try {
            const response = await http.post("/categories", {
                category_id: newCategId,
                faq_name,
                categories: categories.map(category => ({
                    ...category
                }))
            });
            if (response.status === 200) {
                // swal("Success!", response.data.message, "success");
                setAlert({ visible: true, message: response.data.message, type: "success" });
                dispatch(categoriesActions.addCategory({
                    category_id: newCategId,
                    faq_name,
                    categories: categories.map(category => ({
                        ...category
                    }))
                }));
                // Collapse the form after successful submission
                // document.getElementById("category").classList.remove("show");
                resetForm(); // Reset the form after successful submission
            } else {
                // swal("Oops", response.data.message, "error");
                setAlert({ visible: true, message: response.data.message, type: "warning" });
            }
        } catch (ex) {
            // swal("Oops", ex.response.data.message, "error");
            setAlert({ visible: true, message: ex.response.data.message, type: "error" });
        }
    };

    // CSS Starts for Select Dropdown**********************************************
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
    // CSS Ends for Select Dropdown**********************************************

    return (
        <Formik
            initialValues={{ faq_name: '', categories: [{ category_name: '' }] }}
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting, resetForm }) => {
                postData(values, resetForm);
                setSubmitting(false);
            }}
        >
            {({ values, handleSubmit, isSubmitting, setFieldValue }) => (
                <div className="collapse" id="category">
                    <div className="row">
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-body">
                                    <h4 className="d-inline-block mb-3"></h4>
                                    <button type="button" className="close" aria-label="Close" data-target="#category" data-toggle="collapse" aria-expanded="true">
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                    {/* <div className="separator mb-3"></div> */}

                                    <form onSubmit={handleSubmit}>
                                        <div className="row">
                                            <div className="col-12">
                                                <div className="form-group">
                                                    <label htmlFor="">FAQ Menu</label>
                                                    <Select
                                                        styles={customStyles1}
                                                        options={faq
                                                            .sort((a, b) => a.faq_name.localeCompare(b.faq_name)) // Sort alphabetically by faq_name
                                                            .map(ele => ({ label: ele.faq_name, value: ele.faq_name })) // Map to the options format
                                                        }
                                                        value={values.faq_name ? { label: values.faq_name, value: values.faq_name } : null}
                                                        onChange={(option) => setFieldValue('faq_name', option.value)}
                                                        menuPortalTarget={document.body} // Dropdown ko body ke andar render karne ke liye
                                                        menuPosition="fixed" // Dropdown ko fixed position pe render karne ke liye
                                                    />
                                                    <ErrorMessage name="faq_name" component="span" className="text-danger" />
                                                </div>
                                            </div>

                                            <FieldArray name="categories">
                                                {({ push, remove }) => (
                                                    <div className="col-12">
                                                        <div>
                                                            {values.categories.map((category, index) => (
                                                                <div className="form-group" key={index}>
                                                                    <label htmlFor={`categories.${index}.category_name`}>FAQ Category Name</label>
                                                                    <div className="input-group">
                                                                        <Field type="text" name={`categories.${index}.category_name`} className="form-control" placeholder="" maxLength={50} />
                                                                        <div className="input-group-append">
                                                                            <button
                                                                                type="button"
                                                                                className="btn"
                                                                                onClick={() => remove(index)}
                                                                            >
                                                                                <i className="fas fa-minus"></i>
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <ErrorMessage name={`categories.${index}.category_name`} component="span" className="text-danger" />
                                                                </div>
                                                            ))}
                                                            <button
                                                                type="button"
                                                                onClick={() => push({ category_name: '' })}
                                                                className="btn"
                                                            >
                                                                <i className="fas fa-plus"></i> Add Category
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </FieldArray>

                                            <div className="col-12">
                                                <button className="float-right btn btn-primary btn-sm btn-multiple-state" type="submit">
                                                    Submit
                                                </button>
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
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Formik>
    );
}
export default CategCollapse;
