// import React, { useEffect, useState } from 'react';
// import http from "../../services/httpService";
// import { useDispatch, useSelector } from 'react-redux';
// import { attendantActions } from '../../store/invoice_attendantSlice';
// import AttendantTable from './table';
// import DatePicker from 'react-datepicker';
// import "react-datepicker/dist/react-datepicker.css";

// function MainAttendant({ decoded }) {
//     const [search, setSearch] = useState("");
//     const dispatch = useDispatch();
//     const data = useSelector((store) => store.invoice_attendant);
//     const [filteredData, setFilteredData] = useState(data);
//     const [invoice_status, setInvoiceStatus] = useState([]);
//     const [pickdroppoints, setPickDropPoints] = useState([]);
//     const [serviceState, setServiceState] = useState([]);
//     const [mode_of_payment, setModeOfPayment] = useState([]);
//     const [hospital, setHospital] = useState([]);
//     const [currencyType, setCurrencyType] = useState([]);
//     const [attendantData, setAttendantData] = useState([]);
//     const [startDate, setStartDate] = useState(null);
//     const [endDate, setEndDate] = useState(null);
//     const [invoiceAttendant, setInvoiceAttendant] = useState([]);
//     const [patientList, setPatientList] = useState([]);
//     const [invoiceYearRange, setInvoiceYearRange] = useState([]);

//     const [isDataUpdated, setIsDataUpdated] = useState(false);

//     const fetchData = async (endpoint) => {
//         try {
//             const { data } = await http.get(endpoint);
//             return data;
//         } catch (error) {
//             console.error(`Error fetching data from ${endpoint}:`, error);
//             return null;
//         }
//     };

//     const filterPatients = (patientData, assignData) => {
//         const allPatients = patientData.patientlist;
//         if (decoded.user_role === 'Medical Assistant') {
//             return allPatients.filter(patient =>
//                 assignData.some(assign =>
//                     assign.user_email === decoded.user_email &&
//                     assign.user_name === patient.assign_to
//                 )
//             );
//         }

//         if (['Hospital Coordinator', 'Data Manager', 'Super Admin', 'Admin'].includes(decoded.user_role)) {
//             return allPatients;
//         }

//         // Default fallback
//         return allPatients.filter(patient => patient.assign_to !== '');
//     };

//     useEffect(() => {
//         const loadData = async () => {
//             try {
//                 // Fetch assign data
//                 const userData = await fetchData("/userData");
//                 if (!userData) return;

//                 // Fetch patient data
//                 const patientData = await fetchData("/patient_list");
//                 if (!patientData) return;

//                 const response = await fetchData("/invoice_status")
//                 const responseDropPoints = await fetchData("/pick")
//                 const responseSerivceState = await fetchData("/invoice_address_bank")
//                 const responseModeOfPayment = await fetchData("/payment_mode")
//                 const responseCurrency = await fetchData("/currency")
//                 const responseHospital = await fetchData("/hospital")
//                 // Filter invoices based on user role
//                 let responseInvoice;
//                 // Determine filtering logic based on user_role
//                 if (decoded.user_role === "Super Admin" || decoded.user_role === "Admin") {
//                     responseInvoice = await fetchData("/invoices_attendant");
//                 } else {
//                     const allInvoices = await fetchData("/invoices_attendant");
//                     responseInvoice = allInvoices.filter(
//                         (invoice) => invoice.assign_to === decoded.user_name
//                     );
//                 }
//                 const responseInvoiceYearRange = await fetchData("/invoice_year_range")

//                 setInvoiceStatus(response)
//                 setPickDropPoints(responseDropPoints)
//                 setServiceState(responseSerivceState)
//                 setModeOfPayment(responseModeOfPayment)
//                 setCurrencyType(responseCurrency)
//                 setHospital(responseHospital)
//                 setInvoiceAttendant(responseInvoice)
//                 setInvoiceYearRange(responseInvoiceYearRange)

//                 setAttendantData(userData.userData.filter((ele) => ele.attendant === 'Yes'))

//                 // Filter patients based on role and assign data
//                 const finalFilteredList = filterPatients(patientData, userData.userData);
//                 setPatientList(finalFilteredList)
//                 // Dispatch and update local state
//                 dispatch(attendantActions.allAttendant(responseInvoice));
//                 // setFilteredData(finalFilteredList);
//                 setIsDataUpdated(false)
//             } catch (error) {
//                 console.error("Error loading data:", error);
//             }
//         };
//         loadData();
//     }, [dispatch, decoded.user_role, isDataUpdated]);

//     useEffect(() => {
//         if (data) {
//             const result = data.filter((ele) => {
//                 // Convert createdAt to Date objects for comparison
//                 const start_dates = new Date(ele.start_date);
//                 const end_dates = new Date(ele.end_date);

//                 const isWithinDateRange = (!startDate || start_dates >= startDate) && (!endDate || end_dates <= endDate);

//                 // Check for name or ID match and date range
//                 return (
//                     isWithinDateRange &&
//                     (
//                         (ele.patient_name || "").toLowerCase().includes(search.toLowerCase()) ||
//                         (ele.patient_id || "").toLowerCase().includes(search.toLowerCase())
//                     )
//                 );
//             }).reverse();
//             setFilteredData(result);
//         }
//     }, [search, data, startDate, endDate]);

//     const handleEdit = (id) => {
//         setID1(id);
//     }

//     const putData = async (url, obj) => {
//         try {
//             const response = await http.put(url, obj)
//             if (response.status === 200) {
//                 swal("Success!", response.data.message, "success");
//                 // dispatch(patientAllListActions.deletePatientAllList(obj));
//                 // dispatch(patientListActions.addPatientList(obj));
//                 // dispatch(patientListActions.updatePatientList(obj));
//             } else {
//                 swal("Oops", response.data.message, "error");
//             }
//         } catch (ex) {
//             swal("Oops", ex.response.data.message, "error");
//         }
//     }

//     const handleUpdate = (data) => {
//         putData(`/patientIndividual/${data.unique_id}`, data);
//     }

//     return (
//         <div className="container-fluid">
//             {/* Row 1 */}
//             <div className="row">
//                 <div className="col-12">
//                     <div className="d-inline">
//                         <div className="row">
//                             <div className="col-6">
//                                 <h2 className="p-2">Attendant</h2>
//                             </div>
//                             <div className="col-6">
//                                 {/* <button className="btn btn-primary btn-sm float-right btn-multiple-state" data-target="#appointment" data-toggle="collapse" type="button">
//                                     <i className="far fa-plus"></i> Add Attendant
//                                 </button> */}
//                             </div>
//                         </div>
//                     </div>
//                     <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
//                 </div>
//             </div>
//             {/* Row 1 Ends*/}

//             {/* Row 2 */}
//             {/* <AppointmentCollapse data={data} onHandleSubmit={handleUpdate} decoded={decoded} doctor={doctor} setIsDataUpdated={setIsDataUpdated} hospital={hospital} company={company} /> */}
//             {/* <AppointmentEditCollapse data1={data} unique_id={id1} onHandleSubmit={handleUpdate} doctor={doctor} /> */}
//             <AttendantTable
//                 setIsDataUpdated={setIsDataUpdated}
//                 filteredData={filteredData}
//                 setFilteredData={setFilteredData}
//                 search={search}
//                 setSearch={setSearch}
//                 onHanldeEdit={handleEdit}
//                 decoded={decoded}
//                 invoice_status={invoice_status}
//                 pickdroppoints={pickdroppoints}
//                 serviceState={serviceState}
//                 currencyType={currencyType}
//                 hospital={hospital}
//                 mode_of_payment={mode_of_payment}
//                 attendantData={attendantData}
//                 startDate={startDate}
//                 endDate={endDate}
//                 setStartDate={setStartDate}
//                 setEndDate={setEndDate}
//                 patientList={patientList}
//                 invoiceAttendant={invoiceAttendant}
//                 invoiceYearRange={invoiceYearRange}
//             />
//             {/* Row 2 Ends */}
//         </div>
//     );
// }
// export default MainAttendant;
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import http from "../../services/httpService";
import { useDispatch, useSelector } from 'react-redux';
import { attendantActions } from '../../store/invoice_attendantSlice';
import AttendantTable from './table';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useLocation } from 'react-router-dom';

function MainAttendant({ decoded }) {
    const dispatch = useDispatch();
    const data = useSelector((store) => store.invoice_attendant);
    const location = useLocation();

    const [search, setSearch] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [isDataUpdated, setIsDataUpdated] = useState(false);

    const [invoice_status, setInvoiceStatus] = useState([]);
    const [pickdroppoints, setPickDropPoints] = useState([]);
    const [serviceState, setServiceState] = useState([]);
    const [mode_of_payment, setModeOfPayment] = useState([]);
    const [hospital, setHospital] = useState([]);
    const [currencyType, setCurrencyType] = useState([]);
    const [attendantData, setAttendantData] = useState([]);
    const [invoiceAttendant, setInvoiceAttendant] = useState([]);
    const [patientList, setPatientList] = useState([]);
    const [invoiceYearRange, setInvoiceYearRange] = useState([]);

    const fetchData = useCallback(async () => {
        try {
            const [
                userData,
                patientData,
                invoiceData,
                invoiceStatus,
                pickPoints,
                serviceState,
                paymentMode,
                currency,
                hospitalData,
                invoiceYear
            ] = await Promise.all([
                http.get("/userData"),
                http.get("/patient_list"),
                http.get("/invoices_attendant"),
                http.get("/invoice_status"),
                http.get("/pick"),
                http.get("/invoice_address_bank"),
                http.get("/payment_mode"),
                http.get("/currency"),
                http.get("/hospital"),
                http.get("/invoice_year_range"),
            ]);
    
            let updatedPatientList = patientData.data.patientlist;
    
            // Check if a status is selected and filter based on that
            const selectedAttendant = location.state?.invoices;
            if (Array.isArray(selectedAttendant) && selectedAttendant.length > 0) {
                const hospitalUniqueIds = selectedAttendant.map(attendant => attendant.unique_id);
                updatedPatientList = updatedPatientList.filter(patient => hospitalUniqueIds.includes(patient.unique_id));
            }
    
            const assignedPatients = decoded.user_role === "Medical Assistant"
                ? updatedPatientList.filter(patient =>
                    userData.data.userData.some(assign =>
                        assign.user_email === decoded.user_email && assign.user_name === patient.assign_to))
                : updatedPatientList;
    
            const filteredInvoices = ["Super Admin", "Admin"].includes(decoded.user_role)
                ? invoiceData.data
                : invoiceData.data.filter(invoice => invoice.assign_to === decoded.user_name);
    
            setInvoiceStatus(invoiceStatus.data);
            setPickDropPoints(pickPoints.data);
            setServiceState(serviceState.data);
            setModeOfPayment(paymentMode.data);
            setCurrencyType(currency.data);
            setHospital(hospitalData.data);
            setInvoiceAttendant(filteredInvoices);
            setInvoiceYearRange(invoiceYear.data);
            setAttendantData(userData.data.userData.filter(ele => ele.attendant === "Yes"));
            setPatientList(assignedPatients);
    
            dispatch(attendantActions.allAttendant(filteredInvoices));
            setIsDataUpdated(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    }, [decoded.user_role, decoded.user_email, dispatch]);
    
    useEffect(() => {
        fetchData();
    }, [fetchData, isDataUpdated]);

    // const fetchData = useCallback(async () => {
    //     try {
    //         const [userData, patientData, invoiceData, invoiceStatus, pickPoints, serviceState, paymentMode, currency, hospitalData, invoiceYear] = await Promise.all([
    //             http.get("/userData"),
    //             http.get("/patient_list"),
    //             http.get("/invoices_attendant"),
    //             http.get("/invoice_status"),
    //             http.get("/pick"),
    //             http.get("/invoice_address_bank"),
    //             http.get("/payment_mode"),
    //             http.get("/currency"),
    //             http.get("/hospital"),
    //             http.get("/invoice_year_range"),
    //         ]);
            
    //         const assignedPatients = decoded.user_role === 'Medical Assistant' 
    //             ? patientData.data.patientlist.filter(patient =>
    //                 userData.data.userData.some(assign =>
    //                     assign.user_email === decoded.user_email && assign.user_name === patient.assign_to))
    //             : patientData.data.patientlist;
            
    //         const filteredInvoices = ['Super Admin', 'Admin'].includes(decoded.user_role)
    //             ? invoiceData.data
    //             : invoiceData.data.filter(invoice => invoice.assign_to === decoded.user_name);
            
    //         setInvoiceStatus(invoiceStatus.data);
    //         setPickDropPoints(pickPoints.data);
    //         setServiceState(serviceState.data);
    //         setModeOfPayment(paymentMode.data);
    //         setCurrencyType(currency.data);
    //         setHospital(hospitalData.data);
    //         setInvoiceAttendant(filteredInvoices);
    //         setInvoiceYearRange(invoiceYear.data);
    //         setAttendantData(userData.data.userData.filter(ele => ele.attendant === 'Yes'));
    //         setPatientList(assignedPatients);
            
    //         dispatch(attendantActions.allAttendant(filteredInvoices));
    //         setIsDataUpdated(false);
    //     } catch (error) {
    //         console.error("Error fetching data:", error);
    //     }
    // }, [decoded.user_role, decoded.user_email, dispatch]);

    // useEffect(() => {
    //     fetchData();
    // }, [fetchData, isDataUpdated]);

    const filteredData = useMemo(() => {
        return data.filter(ele => {
            const start_dates = new Date(ele.start_date);
            const end_dates = new Date(ele.end_date);
            const isWithinDateRange = (!startDate || start_dates >= startDate) && (!endDate || end_dates <= endDate);
            return isWithinDateRange && (
                (ele.patient_name || "").toLowerCase().includes(search.toLowerCase()) ||
                (ele.patient_id || "").toLowerCase().includes(search.toLowerCase())
            );
        }).reverse();
    }, [data, search, startDate, endDate]);

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="d-inline">
                        <div className="row">
                            <div className="col-6">
                                <h2 className="p-2">Attendant</h2>
                            </div>
                        </div>
                    </div>
                    <img src="src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" />
                </div>
            </div>
            <AttendantTable
                setIsDataUpdated={setIsDataUpdated}
                filteredData={filteredData}
                search={search}
                setSearch={setSearch}
                decoded={decoded}
                invoice_status={invoice_status}
                pickdroppoints={pickdroppoints}
                serviceState={serviceState}
                currencyType={currencyType}
                hospital={hospital}
                mode_of_payment={mode_of_payment}
                attendantData={attendantData}
                startDate={startDate}
                endDate={endDate}
                setStartDate={setStartDate}
                setEndDate={setEndDate}
                patientList={patientList}
                invoiceAttendant={invoiceAttendant}
                invoiceYearRange={invoiceYearRange}
            />
        </div>
    );
}
export default MainAttendant;


