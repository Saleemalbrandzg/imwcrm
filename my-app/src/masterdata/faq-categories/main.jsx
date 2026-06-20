import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import http from "../../services/httpService";
import { categoriesActions } from '../../store/faq-categories';
import CategCollapse from './addForm';
import CategTable from './table';
import CategEditCollapse from './editForm';

function MainCategory({ decoded }) {
    const [search, setSearch] = useState("");
    const dispatch = useDispatch();
    const data = useSelector((store) => store.category);

    const [id1, setID] = useState("")
    const [filteredData, setFilteredData] = useState(data);
    const [faq, setFAQ] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const categResponse = await http.get("/categories");
                const faqResponse = await http.get("/faq");

                dispatch(categoriesActions.allCategory(categResponse.data)) // Corrected dispatch
                setFAQ(faqResponse.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, [dispatch]);

    useEffect(() => {
        if (data) {
            const result = data.filter((ele) =>
                ele.faq_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.category_name.toLowerCase().includes(search.toLowerCase()) ||
                ele.category_id.toLowerCase().includes(search.toLowerCase())
            ).reverse();
            setFilteredData(result);
        }
    }, [search, data]);

    const handleEdit = (id) => {
        setID(id)
    };

    return (
        // <main>
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">FAQ Categories</h2>
                            </div>
                            <div className="col-6">
                                <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#category" data-toggle="collapse" type="button">
                                    <i className="far fa-plus"></i> Add FAQ Category
                                </button>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>

            <CategCollapse faq={faq} />
            <CategEditCollapse data={data} category_id={id1} faq={faq} />
            <CategTable filteredData={filteredData} search={search} setSearch={setSearch} onHanldeEdit={handleEdit} decoded={decoded} />
        </div>
        // </main>
    );
}
export default MainCategory;
