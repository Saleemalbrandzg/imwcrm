import React, { useEffect, useState, useMemo, useCallback } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { addFaqActions } from '../../store/addFaqSlice';
import AddFaqCollapse from './addForm';
import AddFaqEditCollapse from './editForm';
import AddFaqTable from './table';
import Select from 'react-select';

function MainAddFaq({ decoded }) {
    const [formData, setFormData] = useState({
        addfaq_id: "",
        addfaq_question: "",
        addfaq_categories: "",
        addfaq_sub_catefgories: "",
        addfaq_answer: "",
        date_created: "",
        date_modified: ""
    });

    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.add_faq);
    const [id1, setID1] = useState("");
    const [category, setCategory] = useState([]);
    const [subCategory, setSubCategory] = useState([]);
    const [filteredSubCategOptions, setFilteredSubCategOptions] = useState([]);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [faqResponse, categoryResponse, subCategoryResponse] = await Promise.all([
                    http.get("/add_faq"),
                    http.get("/faq"),
                    http.get("/categories")
                ]);

                dispatch(addFaqActions.allAddFaq(faqResponse.data));
                setCategory(categoryResponse.data);
                setSubCategory(subCategoryResponse.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchAllData();
    }, [dispatch]);

    const handleEdit = useCallback((id) => {
        setID1(id);
    }, []);

    const filteredData = useMemo(() => {
        let filtered = [...data];

        if (search) {
            filtered = filtered.filter(faq =>
                faq.addfaq_question.toLowerCase().includes(search.toLowerCase())
            );
        }

        if (formData.addfaq_categories) {
            filtered = filtered.filter(faq => faq.addfaq_categories === formData.addfaq_categories);
        }

        if (formData.addfaq_sub_catefgories) {
            filtered = filtered.filter(faq => faq.addfaq_sub_catefgories === formData.addfaq_sub_catefgories);
        }

        return filtered.reverse();
    }, [data, search, formData.addfaq_categories, formData.addfaq_sub_catefgories]);

    const handleCategorySelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, addfaq_categories: selectedOption.value }));

        const selectedSubCategory = subCategory.find(subCat => subCat.faq_name === selectedOption.value);
        if (selectedSubCategory) {
            const filteredOptions = selectedSubCategory.categories
                .sort((a, b) => a.category_name.localeCompare(b.category_name))
                .map(ele => ({
                    label: ele.category_name,
                    value: ele.category_name
                }));
            setFilteredSubCategOptions(filteredOptions);
        } else {
            setFilteredSubCategOptions([]);
        }
    }, [subCategory]);

    const categOptions = useMemo(() => (
        category
            .sort((a, b) => a.faq_name.localeCompare(b.faq_name))
            .map(ele => ({
                label: ele.faq_name,
                value: ele.faq_name
            }))
    ), [category]);

    const handleSubCategSelect = useCallback((selectedOption) => {
        setFormData(prev => ({ ...prev, addfaq_sub_catefgories: selectedOption.value }));
    }, []);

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
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">F.A.Q</h2>
                            </div>
                            {
                                (decoded && !["Medical Assistant", "Viewer"].includes(decoded.user_role)) && <div className="col-6">
                                    <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#appointment" data-toggle="collapse" type="button">
                                        <i className="far fa-plus"></i> Add FAQ
                                    </button>
                                </div>
                            }
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
                </div>

                <div className="col-lg-4 col-sm-12 mb-3">
                    <div className="input-group">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search FAQ..."
                            autoComplete="off"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <div className="input-group-append">
                            <button type="submit" className="btn btn-primary">
                                <i className="fa fa-search"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 col-sm-12 mb-3">
                    <Select
                        styles={customStyles1}
                        options={categOptions}
                        value={categOptions.find(option => option.value === formData.addfaq_categories)}
                        onChange={handleCategorySelect}
                        placeholder="Select Category"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                    />
                </div>

                <div className="col-lg-4 col-sm-12 mb-3">
                    <Select
                        styles={customStyles1}
                        options={filteredSubCategOptions}
                        value={filteredSubCategOptions.find(option => option.value === formData.addfaq_sub_catefgories)}
                        onChange={handleSubCategSelect}
                        placeholder="Select Sub Category"
                        menuPortalTarget={document.body}
                        menuPosition="fixed"
                    />
                </div>
            </div>

            <AddFaqCollapse data={data} category={category} subCategory={subCategory} />
            <AddFaqEditCollapse data1={data} addfaq_id={id1} category={category} subCategory={subCategory} />
            <AddFaqTable
                data={filteredData}
                search={search}
                setSearch={setSearch}
                onHanldeEdit={handleEdit}
                decoded={decoded}
            />
        </div>
    );
}

export default MainAddFaq;
