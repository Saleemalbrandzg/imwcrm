import React, { useEffect, useState } from 'react';
import http from "../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { addFaqActions } from '../store/addFaqSlice';
import AddFaqCollapse from '../operations/add_faq/addForm';
import Select from 'react-select';
import AddFaqDashboardTable from './faq_dashboard_table';

function MainDashboardFaq({ decoded }) {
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
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all data in parallel
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [faqRes, categoryRes, subCategoryRes] = await Promise.all([
                    http.get("/add_faq"),
                    http.get("/faq"),
                    http.get("/categories")
                ]);

                dispatch(addFaqActions.allAddFaq(faqRes.data));
                setCategory(categoryRes.data);
                setSubCategory(subCategoryRes.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        const filterData = () => {
            let filtered = [...data];
            if (search) {
                filtered = filtered.filter(faq => faq.addfaq_question.toLowerCase().includes(search.toLowerCase()));
            }
            if (formData.addfaq_categories) {
                filtered = filtered.filter(faq => faq.addfaq_categories === formData.addfaq_categories);
            }
            if (formData.addfaq_sub_catefgories) {
                filtered = filtered.filter(faq => faq.addfaq_sub_catefgories === formData.addfaq_sub_catefgories);
            }
            setFilteredData(filtered.reverse());
        };
        filterData();
    }, [data, search, formData.addfaq_categories, formData.addfaq_sub_catefgories]);

    const handleCategorySelect = (selectedOption) => {
        setFormData({ ...formData, addfaq_categories: selectedOption.value });
        const selectedSubCategory = subCategory.find(subCat => subCat.faq_name === selectedOption.value);
        setFilteredSubCategOptions(
            selectedSubCategory ?
                selectedSubCategory.categories.sort((a, b) => a.category_name.localeCompare(b.category_name))
                    .map(ele => ({ label: ele.category_name, value: ele.category_name }))
                : []
        );
    };

    const categOptions = category.sort((a, b) => a.faq_name.localeCompare(b.faq_name))
        .map(ele => ({ label: ele.faq_name, value: ele.faq_name }));

    // if (loading) return <p>Loading FAQs...</p>;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-6">
                    <h2 className="p-2">F.A.Q</h2>
                </div>
                {
                    (decoded && !["Medical Assistant", "Viewer"].includes(decoded.user_role)) && <div className="col-6">
                        <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#appointment" data-toggle="collapse">
                            <i className="far fa-plus"></i> Add FAQ
                        </button>
                    </div>
                }
            </div>
            <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="separator" />
            <div className="row">
                <div className="col-lg-4 col-sm-12 mb-3">
                    <input type="text" className="form-control" placeholder="Search FAQ..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="col-lg-4 col-sm-12 mb-3">
                    <Select styles={{ control: (provided) => ({ ...provided, border: '1px solid #ccc' }) }}
                        options={categOptions}
                        value={categOptions.find(option => option.value === formData.addfaq_categories)}
                        onChange={handleCategorySelect}
                        placeholder="Select Category"
                    />
                </div>
                <div className="col-lg-4 col-sm-12 mb-3">
                    <Select styles={{ control: (provided) => ({ ...provided, border: '1px solid #ccc' }) }}
                        options={filteredSubCategOptions}
                        value={filteredSubCategOptions.find(option => option.value === formData.addfaq_sub_catefgories)}
                        onChange={(selectedOption) => setFormData({ ...formData, addfaq_sub_catefgories: selectedOption.value })}
                        placeholder="Select Sub Category"
                    />
                </div>
            </div>
            <AddFaqCollapse data={data} category={category} subCategory={subCategory} />
            <AddFaqDashboardTable data={filteredData} search={search} setSearch={setSearch} />
        </div>
    );
}

export default MainDashboardFaq;
