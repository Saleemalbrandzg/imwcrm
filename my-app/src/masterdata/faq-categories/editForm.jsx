import React, { useState, useEffect } from "react";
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

function CategEditCollapse({ faq, data, category_id }) {
    const [errorMsg, setErrorMsg] = useState({});
    const dispatch = useDispatch();
    const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert

    const generateNewCategId = () => {
        return 'IMW-' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    };

    useEffect(() => {
        if (category_id && data.length > 0) {
            const category = data.find(ele => ele.category_id === category_id);
            if (category) {
                setInitialValues({
                    faq_name: category.faq_name,
                    categories: category.categories.map(cat => ({
                        category_name: cat.category_name
                    }))
                });
            }
        }
    }, [category_id, data]);

    const [initialValues, setInitialValues] = useState({
        faq_name: '',
        categories: [{ category_name: '' }]
    });

    const postData = async (values) => {
        const { faq_name, categories } = values;
        try {
            const response = await http.put(`/categories/${category_id}`, {
                faq_name,
                categories: categories.map(category => ({
                    ...category
                }))
            });
            if (response.status === 200) {
                if (response.data && response.data.message) {
                    // swal("Success!", response.data.message, "success");
                    setAlert({ visible: true, message: response.data.message, type: "success" });
                } else {
                    swal("Success!", "Category added successfully", "success");
                }
                dispatch(categoriesActions.updateCategory({
                    category_id: category_id,
                    faq_name,
                    categories: categories.map(category => ({
                        ...category
                    }))
                }));
                // Collapse the form after successful submission
                // document.getElementById("edit-category").classList.remove("show");
            } else {
                if (response.data && response.data.message) {
                    // swal("Oops", response.data.message, "error");
                    setAlert({ visible: true, message: response.data.message, type: "warning" });
                } else {
                    swal("Oops", "Something went wrong", "error");
                }
            }
        } catch (ex) {
            if (ex.response && ex.response.data && ex.response.data.message) {
                // swal("Oops", ex.response.data.message, "error");
                setAlert({ visible: true, message: ex.response.data.message, type: "error" });
            } else {
                swal("Oops", "Something went wrong", "error");
            }
        }
    };

    return (
        <Formik
            enableReinitialize // This ensures that the form initializes with new values when initialValues changes
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting }) => {
                postData(values);
                setSubmitting(false);
            }}
        >
            {({ values, handleSubmit, isSubmitting, setFieldValue }) => (
                <div className="collapse" id="edit-category">
                    <div className="row">
                        <div className="col-12">
                            <div className="card mb-4">
                                <div className="card-body">
                                    <h4 className="d-inline-block mb-3"></h4>
                                    <button type="button" className="close" aria-label="Close" data-target="#edit-category" data-toggle="collapse" aria-expanded="true">
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                    {/* <div className="separator mb-3"></div> */}

                                    <form onSubmit={handleSubmit}>
                                        <div className="row">
                                            <div className="col-12">
                                                <div className="form-group">
                                                    <label htmlFor="">FAQ Menu</label>
                                                    <Select
                                                        options={faq
                                                            .sort((a, b) => a.faq_name.localeCompare(b.faq_name)) // Sort alphabetically by faq_name
                                                            .map(ele => ({ label: ele.faq_name, value: ele.faq_name })) // Map to the options format
                                                        }
                                                        value={values.faq_name ? { label: values.faq_name, value: values.faq_name } : null}
                                                        onChange={(option) => setFieldValue('faq_name', option.value)}
                                                        isDisabled={true}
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
                                                <button className="float-right btn btn-primary btn-md btn-multiple-state" type="submit">
                                                    Update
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
export default CategEditCollapse;
