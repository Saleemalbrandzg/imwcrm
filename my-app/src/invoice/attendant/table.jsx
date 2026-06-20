import DataTable from "react-data-table-component"
import http from "../../services/httpService"
import { useDispatch } from "react-redux";
import { attendantActions } from "../../store/invoice_attendantSlice";
import swal from "sweetalert"; // Import SweetAlert
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import GeneratePDF from "./generatePDF";
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import html2pdf from 'html2pdf.js';

function AttendantTable({ invoiceYearRange, patientList, invoiceAttendant, hospital, startDate, endDate, setStartDate, setEndDate, invoice_status, setFilteredData, filteredData, search, setSearch, onHanldeEdit, decoded, setIsDataUpdated, pickdroppoints, serviceState, currencyType, mode_of_payment, attendantData }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ visible: false, message: "", type: "" }); // State for alert
  const [formData, setFormData] = useState({
    unique_id: '',
    patient_id: '',
    patient_name: '',
    start_date: '',
    end_date: '',
    location: [],
    attendant_invoice_status: '',
    service_state: '',
    mode_of_payment: '',
    currency: '',
    fee: '',
    discount: '',
    total: '',
    GST_amount: '',
    note: '',
    attendant: '',
  });
  const [errors, setErrors] = useState({});
  const [selectedRow1, setSelectedRow1] = useState(null);
  const [selectedGenerateRow, setSelectedRow] = useState(null);

  const [view, setView] = useState('');
  const [createInvoice, setCreateInvoice] = useState(false);

  const [patientSel, setPatientsel] = useState('');
  const [prnSel, setPRNData] = useState('');
  const [patientID, setID] = useState('');

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
  }, []);

  const handleAttendantInvoiceStatusSelect = useCallback((selectedOption) => {
    setFormData((prev) => ({ ...prev, attendant_invoice_status: selectedOption.value }));
    setErrors((prevErrors) => ({ ...prevErrors, "attendant_invoice_status": "" }));
  }, []);

  // Memoizing initial form data
  const initialFormData = useMemo(() => {
    if (!selectedRow1) return {};

    return {
      start_date: selectedRow1.start_date || '',
      end_date: selectedRow1.end_date || '',
      location: selectedRow1.location || [],
      attendant_invoice_status: selectedRow1.attendant_invoice_status || '',
      service_state: selectedRow1.service_state || '',
      mode_of_payment: selectedRow1.mode_of_payment || '',
      currency: selectedRow1.currency || '',
      fee: selectedRow1.fee || '',
      discount: selectedRow1.discount || '',
      total: selectedRow1.total || '',
      GST_amount: selectedRow1.GST_amount || '',
      note: selectedRow1.note || '',
      attendant: selectedRow1.attendant || '',
      unique_id: selectedRow1.unique_id || '',
      patient_id: selectedRow1.patient_id || '',
      patient_name: selectedRow1.patient_name || '',
      patient_status: selectedRow1.patient_status || '',
      patient_mobile: selectedRow1.patient_mobile || '',
      patient_gender: selectedRow1.patient_gender || '',
      patient_dob: selectedRow1.patient_dob || '',
      patient_country: selectedRow1.patient_country || '',
      contact_person_mobile: selectedRow1.contact_person_mobile || '',
      contact_person_name: selectedRow1.contact_person_name || '',
      patient_department: selectedRow1.patient_department || '',
      patient_height: selectedRow1.patient_height || '',
      patient_weight: selectedRow1.patient_weight || '',
      patient_age: selectedRow1.patient_age || '',
      patient_month: selectedRow1.patient_month || '',
      patient_passport_number: selectedRow1.patient_passport_number || '',
      patient_passport_photo: selectedRow1.patient_passport_photo || [],
      assign_to: selectedRow1.assign_to || '',
      assistant_comment: selectedRow1.assistant_comment || [],
    };
  }, [selectedRow1]);

  useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  // Memoized total calculation
  const calculatedTotal = useMemo(() => {
    const fee = Number(formData.fee) || 0;
    const discount = Number(formData.discount) || 0;
    const gst = Number(formData.GST_amount) || 0;
    return (fee - discount + gst).toFixed(2);
  }, [formData.fee, formData.discount, formData.GST_amount]);

  // Update total in formData when calculatedTotal changes
  useEffect(() => {
    setFormData((prev) => ({ ...prev, total: calculatedTotal }));
  }, [calculatedTotal]);

  const handleModeOfPaymentSelect = useCallback((selectedOption) => {
    setFormData(prev => ({ ...prev, mode_of_payment: selectedOption.value }));
    setErrors(prev => ({ ...prev, "mode_of_payment": "" }));
  }, []);

  const handleCurrencySelect = useCallback((selectedOption) => {
    setFormData(prev => ({ ...prev, currency: selectedOption.value }));
    setErrors(prev => ({ ...prev, "currency": "" }));
  }, []);

  const handleAttendantSelect = useCallback((selectedOption) => {
    setFormData(prev => ({ ...prev, attendant: selectedOption.value }));
    setErrors(prev => ({ ...prev, "attendant": "" }));
  }, []);


  const calculateGST = (state) => {
    const selectedState = serviceState.find(item => item.service_state === state);

    if (selectedState) {
      // Extract values and replace empty strings with '0'
      const CGST = selectedState.CGST?.replace('%', '') || '0';
      const SGST = selectedState.SGST?.replace('%', '') || '0';
      const IGST = selectedState.IGST?.replace('%', '') || '0';
      // Sum the parsed values
      const gstSum = parseFloat(CGST) + parseFloat(SGST) + parseFloat(IGST);
      return `${gstSum}%`; // Return as string with '%' if required
    }

    return '0%'; // Default value when state is not found
  };

  const handleServiceStatusSelect = useCallback((selectedOption) => {
    const selectedState = selectedOption?.value || "";
    const gstAmount = calculateGST(selectedState);

    setFormData(prev => ({
      ...prev,
      service_state: selectedState,
      GST_amount: gstAmount,
    }));
    setErrors(prev => ({ ...prev, "service_state": "" }));
  }, [calculateGST]);

  const invoiceStatusOptions = useMemo(() => (
    invoice_status
      .sort((a, b) => a.invoice_status.localeCompare(b.invoice_status))
      .map(ele => ({ label: ele.invoice_status, value: ele.invoice_status }))
  ), [invoice_status]);

  const patientOptions = useMemo(() => (
    patientList.map(ele => ({
      label: ele.patient_name,
      value: ele.patient_name,
      id: ele.unique_id,
      prn: ele.patient_id,
    }))
  ), [patientList]);

  const prnOptions = useMemo(() => (
    patientList.map(ele => ({
      label: ele.patient_id,
      value: ele.patient_id,
      id: ele.unique_id,
      name: ele.patient_name,
    }))
  ), [patientList]);

  const handlePatientSelect = useCallback((selectedOption) => {
    const selectedPatient = patientList.find(ele => ele.patient_name === selectedOption.value);
    if (selectedPatient) {
      setPRNData(selectedPatient.patient_id);
      setPatientsel(selectedPatient.patient_name);
      setID(selectedPatient.unique_id);
      setSelectedRow(selectedPatient);
    }
  }, [patientList]);

  const handlePrnSelect = useCallback((selectedOption) => {
    const selectedPatient = patientList.find(ele => ele.patient_id === selectedOption.value);
    if (selectedPatient) {
      setPRNData(selectedPatient.patient_id);
      setPatientsel(selectedPatient.patient_name);
      setID(selectedPatient.unique_id);
      setSelectedRow(selectedPatient);
    }
  }, [patientList]);

  const attendantOptions = useMemo(() => (
    attendantData
      .sort((a, b) => a.user_name.localeCompare(b.user_name))
      .map(ele => ({ label: ele.user_name, value: ele.user_name }))
  ), [attendantData]);

  const pickDropOptions = useMemo(() => ([
    ...pickdroppoints
      .sort((a, b) => a.points.localeCompare(b.points))
      .map(ele => ({ label: ele.points, value: ele.points })),
    ...hospital.map(hosp => ({ label: hosp.hospital_name, value: hosp.hospital_name }))
  ]), [pickdroppoints, hospital]);

  const currencyOptions = useMemo(() => (
    currencyType
      .sort((a, b) => a.currency_name.localeCompare(b.currency_name))
      .map(ele => ({ label: ele.currency_name, value: ele.currency_name }))
  ), [currencyType]);

  const modeOfPaymentOptions = useMemo(() => (
    mode_of_payment
      .sort((a, b) => a.paymentmode_name.localeCompare(b.paymentmode_name))
      .map(ele => ({ label: ele.paymentmode_name, value: ele.paymentmode_name }))
  ), [mode_of_payment]);

  const serviceStateOptions = useMemo(() => (
    Object.values(serviceState.reduce((acc, curr) => {
      if (!acc[curr.service_state]) {
        acc[curr.service_state] = { points: curr.service_state };
      }
      return acc;
    }, {}))
      .sort((a, b) => a.points.localeCompare(b.points))
      .map(ele => ({ label: ele.points, value: ele.points }))
  ), [serviceState]);

  const handleEdit = useCallback((row, text) => {
    setCreateInvoice(false);
    setSelectedRow1(row);
    setView(text);
  }, []);

  const handleSharePDF = async (rowData) => {
    try {
      // Helper function to convert ISO 8601 date to "YYYY-MM-DD" format
      const convertToSimpleDate = (isoDate) => {
        const date = new Date(isoDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${day}-${month}-${year}`;
      };

      // Convert start_date and end_date to simple date format
      const formattedStartDate = convertToSimpleDate(rowData.start_date);
      const formattedEndDate = convertToSimpleDate(rowData.end_date);

      // Extract last two characters of the year for comparison
      const startYearLastTwo = formattedStartDate.slice(-2);
      const endYearLastTwo = formattedEndDate.slice(-2);

      // Filter the invoice array for a match with rowData
      const matchedInvoice = invoiceYearRange.find(inv => {
        const invStartLastTwo = inv.invoice_year_range.slice(-2);
        const invEndLastTwo = inv.invoice_end_year_range.slice(-2);
        // return invStartLastTwo === startYearLastTwo && invEndLastTwo === endYearLastTwo;
        return invStartLastTwo === startYearLastTwo;
      });

      if (!matchedInvoice) {
        swal("No Match", "No matching invoice range found for the selected dates.", "warning");
        return;
      }

      const filtData = serviceState.filter((ele) => ele.service_state === rowData.service_state);
      const filteredElement = filtData.length > 0 ? filtData[0] : {};
      const rowDatas = {
        ...rowData,
        invoice_address_bank_id: filteredElement.invoice_address_bank_id,
        tax_reg_adrress: filteredElement.tax_reg_adrress,
        invoice_reg_adrress: filteredElement.invoice_reg_adrress,
        corporate_adrress: filteredElement.corporate_adrress,
        bank_detail: filteredElement.bank_detail,
        service_invoice: filteredElement.service_invoice,
        SAC_HSN_Code: filteredElement.SAC_HSN_Code,
        complaint_detail: filteredElement.complaint_detail,
        CGST: filteredElement.CGST,
        SGST: filteredElement.SGST,
        IGST: filteredElement.IGST,
        service_state: filteredElement.service_state,
        state_code: filteredElement.state_code,
        GST_No: filteredElement.GST_No,
      };
      // Include the matched invoice data in the PDF generation process
      rowDatas.matched_invoice_number = 'IMW-' + matchedInvoice.invoice_year_range + '-' + matchedInvoice.invoice_end_year_range + '-S';
      // Generate the PDF content
      const pdfContent = GeneratePDF(rowDatas, "Invoice"); // Ensure this returns a valid HTML string

      // Use html2pdf.js to generate PDF as Blob
      const pdfBlob = await new Promise((resolve) => {
        const opt = {
          margin: [0, 0, 0, 0],
          filename: `${rowData.patient_id}-${rowData.patient_name}-${rowData.patient_department}-${rowData.patient_country}-Invoice.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'px', format: [1250, 842], orientation: 'portrait' }
        };
        const element = document.createElement('div');
        element.innerHTML = pdfContent;
        html2pdf()
          .from(element)
          .set(opt)
          .outputPdf('blob')
          .then(resolve);
      });

      // Check if the Web Share API is supported
      if (navigator.share) {
        const file = new File([pdfBlob], `${rowData.patient_id}-${rowData.patient_name}-${rowData.patient_department}-${rowData.patient_country}-Invoice.pdf`, { type: 'application/pdf' });
        navigator
          .share({
            title: 'Invoice',
            text: 'Here is the invoice PDF.',
            files: [file],
          })
          .then(() => {
            // swal("Success", "PDF shared successfully!", "success");
          })
          .catch((error) => {
            console.error("Share failed:", error);
            // swal("Error", "Sharing failed. Please try again.", "error");
          });
      } else {
        // Fallback if Web Share API is not supported
        swal("Oops", "Sharing is not supported on this browser. Please download the PDF.", "warning");
      }
    } catch (error) {
      console.error("Error generating or sharing PDF:", error);
      swal("Error", "Could not generate or share PDF. Please try again.", "error");
    }
  };

  const handlePDF = async (rowData, text) => {
    try {
      // Helper function to convert ISO 8601 date to "YYYY-MM-DD" format
      const convertToSimpleDate = (isoDate) => {
        const date = new Date(isoDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${day}-${month}-${year}`;
      };

      // Convert start_date and end_date to simple date format
      const formattedStartDate = convertToSimpleDate(rowData.start_date);
      const formattedEndDate = convertToSimpleDate(rowData.end_date);

      // Extract last two characters of the year for comparison
      const startYearLastTwo = formattedStartDate.slice(-2);
      const endYearLastTwo = formattedEndDate.slice(-2);

      // Filter the invoice array for a match with rowData
      const matchedInvoice = invoiceYearRange.find(inv => {
        const invStartLastTwo = inv.invoice_year_range.slice(-2);
        const invEndLastTwo = inv.invoice_end_year_range.slice(-2);
        // return invStartLastTwo === startYearLastTwo && invEndLastTwo === endYearLastTwo;
        return invStartLastTwo === startYearLastTwo;
      });

      if (!matchedInvoice) {
        swal("No Match", "No matching invoice range found for the selected dates.", "warning");
        return;
      }

      const filtData = serviceState.filter((ele) => ele.service_state === rowData.service_state);
      const filteredElement = filtData.length > 0 ? filtData[0] : {};
      const rowDatas = {
        ...rowData,
        invoice_address_bank_id: filteredElement.invoice_address_bank_id,
        tax_reg_adrress: filteredElement.tax_reg_adrress,
        invoice_reg_adrress: filteredElement.invoice_reg_adrress,
        corporate_adrress: filteredElement.corporate_adrress,
        bank_detail: filteredElement.bank_detail,
        service_invoice: filteredElement.service_invoice,
        SAC_HSN_Code: filteredElement.SAC_HSN_Code,
        complaint_detail: filteredElement.complaint_detail,
        CGST: filteredElement.CGST,
        SGST: filteredElement.SGST,
        IGST: filteredElement.IGST,
        service_state: filteredElement.service_state,
        state_code: filteredElement.state_code,
        GST_No: filteredElement.GST_No,
      };

      // Include the matched invoice data in the PDF generation process
      rowDatas.matched_invoice_number = 'IMW-' + matchedInvoice.invoice_year_range + '-' + matchedInvoice.invoice_end_year_range + '-S';

      const pdfContent = GeneratePDF(rowDatas, text); // Ensure this returns valid HTML string
      // Open a new tab, write content, and print
      const newTab = window.open('', '_blank');
      if (newTab) {
        newTab.document.write(pdfContent);
        newTab.document.close();
        setTimeout(() => {
          newTab.print();
        }, 2000);
        // newTab.print();
      } else {
        swal("Oops", "Could not open a new tab. Please allow popups.", "error");
        return; // Exit if the tab couldn't be opened
      }

      const pdfOptions = {
        margin: [0, 0, 0, 0],
        filename: `${rowData.patient_id}-Invoice.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'px', format: [1250, 842], orientation: 'portrait' }
      };

      const pdfBlob = await html2pdf().set(pdfOptions).from(pdfContent).outputPdf('blob');

      // Send the PDF blob to the backend
      const pdfFormData = new FormData();
      pdfFormData.append('patientInvoiceId', 'IMW-' + matchedInvoice.invoice_year_range + '-' + matchedInvoice.invoice_end_year_range + '-S-' + rowData.unique_invoice_no);
      pdfFormData.append('patientId', rowData.patient_id);
      pdfFormData.append('patientName', rowData.patient_name);
      pdfFormData.append('patientDepartment', rowData.patient_department);
      pdfFormData.append('patientCountry', rowData.patient_country);
      pdfFormData.append('patientTax', text ? text : "");
      pdfFormData.append('pdf', pdfBlob, `${rowData.patient_id}-Invoice.pdf`);

      // Error handling for PDF saving
      if (rowData.attendant_invoice_status === 'Paid') {
        try {
          await http.post('/save_invoice_pdf', pdfFormData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          });
        } catch (savePdfError) {
          console.error("Error uploading PDF to backend:", savePdfError);
          swal("Oops", "Error uploading PDF to backend", "error");
          return;
        }
      }
    } catch (ex) {
      console.error('API error:', ex.response?.data || ex.message);
      swal("Oops", "An error occurred: " + ex.message, "error");
    }
  };

  const handleCreateInvoice = () => {
    // Reset the form state
    setFormData({
      start_date: '',
      end_date: '',
      location: [],
      attendant_invoice_status: null,
      service_state: null,
      mode_of_payment: null,
      currency: null,
      fee: '',
      discount: '',
      total: '',
      GST_amount: '',
      note: '',
      attendant: null,
      // Add other default values if necessary
    });
    setPRNData(null);
    setPatientsel(null);
    // Set create invoice flag to true
    setCreateInvoice(true);
    setView('');
    setSelectedRow1(null)
  };

  const prepareInvoiceData = () => ({
    location: formData.location,
    start_date: formData.start_date,
    end_date: formData.end_date,
    invoice_amount: formData.invoice_amount,
    attendant_invoice_status: formData.attendant_invoice_status,
    service_state: formData.service_state,
    mode_of_payment: formData.mode_of_payment,
    currency: formData.currency,
    fee: formData.fee,
    discount: formData.discount,
    total: formData.total,
    GST_amount: formData.GST_amount,
    note: formData.note,
    attendant: formData.attendant,
  });
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const invoiceData = prepareInvoiceData();
      if (createInvoice) {
        const selectedRowGenerateData = { ...selectedGenerateRow, ...invoiceData };
        await postData('/invoices_attendant', selectedRowGenerateData);
      } else {
        const selectedRowData = { ...selectedRow1, ...invoiceData };
        await putData(`/invoices_attendant/${selectedRow1.unique_id}`, selectedRowData);
      }
    } finally {
      setLoading(false);
    }
  };

  const postData = async (url, obj) => {
    try {
      const response = await http.post(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        setIsDataUpdated(true);
        // Reset the form state
        setFormData({
          unique_id: '',
          patient_id: '',
          patient_name: '',
          start_date: '',
          end_date: '',
          location: [],
          attendant_invoice_status: '',
          service_state: '',
          mode_of_payment: '',
          currency: '',
          fee: '',
          discount: '',
          total: '',
          GST_amount: '',
          note: '',
          attendant: '',
          // Add other default values if necessary
        });
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 400) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({ visible: true, message: ex.response.data.message, type: "error" });
      } else {
        // Handle any unexpected errors
        // swal("Error", "An error occurred ", "error");
        setAlert({ visible: true, message: "An error occurred ", type: "error" });
      }
    }
  }

  const putData = async (url, obj) => {
    try {
      const response = await http.put(url, obj);
      if (response.status === 200) {
        // swal("Success!", response.data.message, "success");
        setAlert({ visible: true, message: response.data.message, type: "success" });
        setIsDataUpdated(true);
      } else if (response.status === 400) {
        // swal("Oops", response.data.message, "error");
        setAlert({ visible: true, message: response.data.message, type: "warning" });
      }
    } catch (ex) {
      if (ex.response && ex.response.status === 500) {
        // swal("Oops", ex.response.data.message, "error");
        setAlert({ visible: true, message: ex.response.data.message, type: "error" });
      } else {
        // Handle any unexpected errors
        // swal("Error", "An error occurred ", "error");
        setAlert({ visible: true, message: "An error occurred ", type: "error" });
      }
    }
  }

  const columns = [
    {
      name: "PRN",
      selector: row => row.patient_id,
      sortable: true,
    },
    {
      name: "Patient Name",
      selector: row => row.patient_name,
      sortable: true,
      wrap: true
    },
    {
      name: "Location",
      cell: row => (
        <div style={{
          display: '-webkit-box',
          WebkitLineClamp: 5, /* Limit to 3 lines */
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          maxHeight: '4.5em', /* Adjust based on font size */
          lineHeight: '1.5em', /* Adjust to match line height */
          whiteSpace: 'normal' /* Allows multiline text */
        }}>
          {row.location.map((ele) => ele.value)}
        </div>
      ),
      sortable: true,
      wrap: true
    },
    {
      name: "Start Date",
      selector: row => {
        if (row.start_date) {
          const dateTime = new Date(row.start_date);
          const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
          const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
          return (
            <>
              <div>{formattedDate}</div>
              <div>{formattedTime}</div>
            </>
          );
        }
        return ""; // Return an empty string if end_date is not present
      },
      sortable: true
    },
    {
      name: "End Date",
      selector: row => {
        if (row.end_date) {
          const dateTime = new Date(row.end_date);
          const formattedDate = `${dateTime.getDate()}-${dateTime.toLocaleString('default', { month: 'short' })}-${dateTime.getFullYear()}`;
          const formattedTime = `${dateTime.getHours()}:${dateTime.getMinutes() < 10 ? '0' : ''}${dateTime.getMinutes()} ${dateTime.getHours() >= 12 ? 'PM' : 'AM'}`;
          return (
            <>
              <div>{formattedDate}</div>
              <div>{formattedTime}</div>
            </>
          );
        }
        return ""; // Return an empty string if end_date is not present
      },
      sortable: true
    },
    {
      name: "Invoice Amount",
      selector: row => row.total,
      sortable: true
    },
    {
      name: "Invoice Status",
      selector: row =>
        <>
          <Select
            styles={customStyles2}
            options={invoiceStatusOptions}
            value={invoiceStatusOptions.find(option => option.value === row.attendant_invoice_status)}
            onChange={handleCurrencySelect}
            onClick={() => openModal(row)} // Trigger modal on click
            menuPortalTarget={document.body}
            menuPosition="fixed"
            isDisabled
          />
        </>,
      sortable: true
    },
    {
      name: "Action",
      cell: row =>
        <>
          {/* Show PDF generation option */}
          <a href="javascript:void(0);" className="btn btn-edit btn-xs mr-1" data-toggle="modal" data-target="#editAttendant" onClick={() => handleEdit(row)}><i className="fad fa-pencil"></i></a>
          <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" data-toggle="modal" data-target="#editAttendant" onClick={() => handleEdit(row, "view")}><i className="fad fa-eye"></i></a>

          <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handlePDF(row)}><i className="far fa-copyright"></i></a>
          <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handlePDF(row, "tax")}><i className="fas fa-text"></i></a>
          <a href="javascript:void(0);" className="btn btn-view btn-xs mr-1" onClick={() => handleSharePDF(row)}><i className="fas fa-share-alt"></i></a>
        </>
    }
  ]

  const customStyles = {
    headRow: {
      style: {
        fontWeight: 'bold',
        backgroundImage: 'linear-gradient(to right, #009687 51%, #104099 100%)',
        color: 'white',
        minHeight: '43px',
        borderBottomWidth: '0px',
      },
    },
    headCells: {
      style: {
        '&:last-child': {
          width: '200px !important',
          maxWidth: '200px !important',
          minWidth: '200px !important',
          textAlign: 'right !important',
          justifyContent: 'flex-end !important',
        },
        '&:nth-last-child(3)': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    cells: {
      style: {
        '&:last-child': {
          width: '200px !important',
          maxWidth: '200px !important',
          minWidth: '200px !important',
          textAlign: 'right !important',
          justifyContent: 'flex-end !important',
        },
        '&:nth-last-child(3)': {
          width: '150px !important',
          maxWidth: '150px !important',
          minWidth: '150px !important',
        },
        borderRight: '1px solid #e0e0e0', // Right border color
        borderLeft: '1px solid #edeeee', // Left border color
      },
    },
    rows: {
      style: {
        '&:nth-of-type(odd)': {
          backgroundColor: '#e8faf5', // Odd row background color
        },
        '&:nth-of-type(even)': {
          backgroundColor: '#006a693d', // Even row background color
        },
      },
    },
  };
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
  const customStyles2 = {
    control: (provided) => ({
      ...provided,
      border: '1px solid #ccc',
      boxShadow: 'none',
      // width: '140px', // Adjusted width to match status badges
      marginBottom: '4px',
      // textAlign: 'center', // Center text within the control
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
    <>
      <div className="row">
        <div className="col-12">
          <div className="card mb-4">
            <div className="card-body">
              <DataTable
                columns={columns}
                data={filteredData}
                pagination
                paginationPerPage={50} // Set default number of rows per page to 200
                paginationRowsPerPageOptions={[50, 100, 200, 500]}
                // selectableRows
                selectableRowsHighlight
                highlightOnHover
                subHeader
                fixedHeader
                subHeaderComponent={
                  <div className="patient-list-dataTable container d-flex flex-column flex-md-row justify-content-md-end align-items-center">
                    <div className="row">
                      {/* Date Pickers and Search Box */}
                      <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                        <button className="btn btn-lg btn-primary" data-toggle="modal" data-target="#editAttendant" onClick={() => handleCreateInvoice()}>
                          Create Invoice
                        </button>
                      </div>
                      <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                        <DatePicker
                          selected={startDate}
                          onChange={(date) => setStartDate(date)}
                          placeholderText="Start Date"
                          className="form-control"
                          isClearable
                          dateFormat="MMM dd yyyy"
                        />
                      </div>
                      <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                        <DatePicker
                          selected={endDate}
                          onChange={(date) => setEndDate(date)}
                          placeholderText="End Date"
                          className="form-control"
                          isClearable
                          dateFormat="MMM dd yyyy"
                        />
                      </div>
                      <div className="col-12 col-md-auto mb-2 mb-md-0 px-md-1">
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Search...'
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                }
                customStyles={customStyles}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Starts*/}
      <div className="modal" id="editAttendant" role="dialog">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-body card">
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="col-10">
                    <h4 className="d-inline-block mb-3"> {createInvoice === true ? 'Add Attendant' : view === 'view' ? 'View Attendant' : 'Edit Attendant'}</h4>
                  </div>
                  <div className="col-2">
                    <button type="button" className="close" aria-label="Close" data-target="#editAttendant" data-toggle="modal" aria-expanded="true">
                      <span aria-hidden="true">&times;</span>
                    </button>
                  </div>
                </div>
                <img src="/src/assets/al-images/line.svg" width="100%" height="3px" className="separator mb-3" alt="Separator" />
                <div className="form-row">
                  {createInvoice === true &&
                    <>
                      <div className="form-group col-6 has-float-label">
                        <span><i className="far fa-id-card mr-1"></i> PRN </span>
                        <div className="input-group">
                          <Select
                            // styles={customStyles}
                            options={prnOptions}
                            value={prnOptions.find(option => option.value === prnSel) || null}
                            onChange={handlePrnSelect}
                          // menuPortalTarget={document.body} // Render dropdown inside the body
                          // menuPosition="fixed" // Keep dropdown in fixed position
                          // placeholder="Select By Patient Id..."
                          />
                          {/* {errorMsg.patient_name && <div className="text-danger">{errorMsg.patient_name}</div>} */}
                        </div>
                      </div>

                      <div className="form-group col-6 has-float-label">
                        <span><i className="far fa-id-card mr-1"></i> Patient Name </span>
                        <div className="input-group">
                          <Select
                            // styles={customStyles1}
                            options={patientOptions}
                            value={patientOptions.find(option => option.value === patientSel) || null}
                            onChange={handlePatientSelect}
                          // menuPortalTarget={document.body} // Render dropdown inside the body
                          // menuPosition="fixed" // Keep dropdown in fixed position
                          // placeholder="Select By Patient Name..."
                          />
                          {/* {errorMsg.patient_name && <div className="text-danger">{errorMsg.patient_name}</div>} */}
                        </div>
                      </div>
                    </>
                  }

                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-id-card mr-1"></i> Service State </span>
                    <Select
                      options={serviceStateOptions}
                      value={serviceStateOptions.find(option => option.value === formData.service_state) || null}
                      onChange={handleServiceStatusSelect}
                      isDisabled={view === 'view'}
                      styles={{
                        singleValue: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // darker color
                        }),
                        input: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // also affects the text color while typing/searching
                        }),
                      }}
                    />
                    {/* {errorMsg.patient_name && <div className="text-danger">{errorMsg.patient_name}</div>} */}
                  </div>
                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-id-card mr-1"></i> Status </span>
                    <Select
                      // styles={customStyles2}
                      options={invoiceStatusOptions}
                      value={invoiceStatusOptions.find(option => option.value === formData.attendant_invoice_status) || null}
                      onChange={handleAttendantInvoiceStatusSelect}
                      // onClick={() => handleStatus(row)}
                      // menuPortalTarget={document.body}
                      // menuPosition="fixed"
                      isDisabled={view === 'view'}
                      styles={{
                        singleValue: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // darker color
                        }),
                        input: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // also affects the text color while typing/searching
                        }),
                      }}
                    />
                    {/* {errorMsg.patient_name && <div className="text-danger">{errorMsg.patient_name}</div>} */}
                  </div>
                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-map-marker-alt mr-1"></i> Location </span>
                    <Select
                      options={pickDropOptions}
                      isMulti
                      value={formData.location}
                      onChange={(selectedOptions) => {
                        setFormData((prev) => ({
                          ...prev,
                          location: selectedOptions,
                        }));
                      }}
                      placeholder="Select Multiple Locations..."
                      isDisabled={view === 'view'}
                    />

                    {/* {errorMsg.patient_mobile && <div className="text-danger">{errorMsg.patient_mobile}</div>} */}
                  </div>
                  <div className="form-group col-6 has-float-label">
                    <div className="input-group">
                      <DatePicker
                        selected={formData.start_date}
                        onChange={(date) =>
                          setFormData((prev) => ({
                            ...prev,
                            start_date: date,
                          }))
                        }
                        placeholderText="Start Date"
                        className="form-control"
                        isClearable
                        dateFormat="MMM dd, yyyy"
                        readOnly={view === 'view'}
                      />
                    </div>
                  </div>

                  <div className="form-group col-6 has-float-label">
                    <div className="input-group">
                      <DatePicker
                        selected={formData.end_date}
                        onChange={(date) =>
                          setFormData((prev) => ({
                            ...prev,
                            end_date: date,
                          }))
                        }
                        placeholderText="End Date"
                        className="form-control"
                        isClearable
                        dateFormat="MMM dd, yyyy"
                        readOnly={view === 'view'}
                      />
                    </div>
                  </div>

                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-usd-circle mr-1"></i> Mode of Payment </span>
                    <Select
                      // styles={customStyles2}
                      options={modeOfPaymentOptions}
                      value={modeOfPaymentOptions.find(option => option.value === formData.mode_of_payment) || null}
                      onChange={handleModeOfPaymentSelect}
                      // onClick={() => handleStatus(row)}
                      // menuPortalTarget={document.body}
                      // menuPosition="fixed"
                      isDisabled={view === 'view'}
                      styles={{
                        singleValue: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // darker color
                        }),
                        input: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // also affects the text color while typing/searching
                        }),
                      }}
                    />
                    {/* {errorMsg.patient_email && <div className="text-danger">{errorMsg.patient_email}</div>} */}
                  </div>
                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-rupee-sign mr-1"></i> Currency </span>
                    <Select
                      // styles={customStyles2}
                      options={currencyOptions}
                      value={currencyOptions.find(option => option.value === formData.currency) || null}
                      onChange={handleCurrencySelect}
                      // onClick={() => handleStatus(row)}
                      // menuPortalTarget={document.body}
                      // menuPosition="fixed"
                      isDisabled={view === 'view'}
                      styles={{
                        singleValue: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // darker color
                        }),
                        input: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // also affects the text color while typing/searching
                        }),
                      }}
                    />
                  </div>
                  <div className="form-group col-6 has-float-label">
                    <span><i className="far fa-rupee-sign"></i> Fee </span>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        name="fee"
                        value={formData.fee}
                        placeholder=""
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow only numbers, up to 6 digits, and an optional decimal part
                          if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
                            setFormData({ ...formData, fee: value });
                          }
                        }}
                        readOnly={view === 'view'}
                      // onBlur={handleFocusValidation}
                      />
                    </div>
                  </div>

                  {/* Remaining form fields */}

                  {/* Contact Person */}
                  <div className="form-group col-6 has-float-label">
                    <span><i className="far fa-rupee-sign"></i> Discount </span>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        name="discount"
                        value={formData.discount}
                        placeholder=""
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow only numbers, up to 6 digits, and an optional decimal part
                          if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
                            setFormData({ ...formData, discount: value });
                          }
                        }}
                        readOnly={view === 'view'}
                      // onBlur={handleFocusValidation}
                      />
                    </div>
                  </div>

                  <div className="form-group col-6 has-float-label">
                    <span><i className="far fa-rupee-sign"></i> Total </span>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        name="total"
                        value={formData.total = (
                          // Ensure the values are numbers before performing calculations
                          ((parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0)) +
                          (((parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0)) * (parseFloat(formData.GST_amount) || 0) / 100)
                        ).toFixed(2)}
                        placeholder=""
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow numbers with an optional decimal up to 2 places
                          if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
                            setFormData({ ...formData, total: value });
                          }
                        }}
                        readOnly={view === 'view'}
                      />
                    </div>
                  </div>

                  <div className="form-group col-6 has-float-label">
                    <span><i className="far fa-percent mr-1"></i> GST </span>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        name="GST_amount"
                        value={formData.GST_amount}
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow only up to 3 digits followed by a % symbol
                          if (/^\d{0,3}%?$/.test(value)) {
                            // Ensure the value ends with a '%'
                            const updatedValue = value.includes('%') ? value : value + '%';
                            setFormData({ ...formData, GST_amount: updatedValue });
                          }
                        }}
                        readOnly
                      // onBlur={handleFocusValidation}
                      />
                    </div>
                  </div>

                  <div className="form-group col-12 has-float-label">
                    <span><i className="far fa-edit mr-1"></i> Note </span>
                    <div className="input-group">
                      <textarea
                        type="text"
                        className="form-control"
                        name="note"
                        value={formData.note}
                        placeholder=""
                        onChange={(e) => {
                          const value = e.target.value;
                          // Allow input only if length is less than or equal to 40 characters
                          if (value.length < 300) {
                            handleChange(e);
                          }
                        }}
                        readOnly={view === 'view'}
                      // onBlur={handleFocusValidation}
                      />
                    </div>
                  </div><div className="form-group col-12 has-float-label">
                    <span><i className="far fa-id-card mr-1"></i> Attendant </span>
                    <Select
                      // styles={customStyles2}
                      options={attendantOptions}
                      value={attendantOptions.find(option => option.value === formData.attendant) || null}
                      onChange={handleAttendantSelect}
                      // onClick={() => handleStatus(row)}
                      // menuPortalTarget={document.body}
                      // menuPosition="fixed"
                      isDisabled={view === 'view'}
                      styles={{
                        singleValue: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // darker color
                        }),
                        input: (provided) => ({
                          ...provided,
                          color: '#3a3a3a', // also affects the text color while typing/searching
                        }),
                      }}
                    />
                    {/* {errorMsg.patient_email && <div className="text-danger">{errorMsg.patient_email}</div>} */}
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
                <div className="modal-footer">
                  {view === 'view' ? '' : <button type="submit" className="btn btn-primary">
                    {loading ? <span className="spinner-border spinner-border-sm"></span> : createInvoice === true ? 'Generate Invoice' : 'Update'}
                  </button>}
                  {loading ? '' : <button type="button" className="btn btn-outline-danger" data-dismiss="modal">Close</button>}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Ends*/}

      <style>{`
        .react-datepicker-popper {
          z-index: 1050; /* Ensure the dropdown is above other content */
          line-height: 0;
        }
      `}</style>
    </>
  );
}
export default AttendantTable;