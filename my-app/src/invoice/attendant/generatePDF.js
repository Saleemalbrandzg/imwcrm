// PdfGenerator.js
import logo from '../../assets/pdfImg/iMW-logo-png.png';

const GeneratePDF = (rowData, text) => {
    // Function to format a date into day, month, year, and time, with fallback if the date is falsy
    const formatDate = (dateString) => {
        if (!dateString) return '&emsp;';
        const date = new Date(dateString);
        return `${date.getDate()}-${date.toLocaleString('default', { month: 'short' })}-${date.getFullYear()}`;
    };
    // Get today's date in 'dd-MMM-yyyy' format
    const getCurrentDate = () => {
        const today = new Date();
        return `${today.getDate()}-${today.toLocaleString('default', { month: 'short' })}-${today.getFullYear()}`;
    };

    const date = formatDate(rowData.start_date);
    const enddate = formatDate(rowData.end_date);

    const newDate = getCurrentDate();

    // const sum =
    //     (parseFloat(rowData.fee) - parseFloat(rowData.discount)) +
    //     parseFloat(rowData.CGST) +
    //     parseFloat(rowData.SGST);

    const contactSection = text !== 'tax'
        ? ` 
        <tr>
            <td>
                <table cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                    <tbody>
                        <tr>
                            <td style="width:300px; max-width: 300px; padding: 0">&nbsp;</td>
                        </tr>
                        <tr>
                            <td style="font-style: italic;">
                                ${rowData.complaint_detail}
                            </td>
                        </tr>
                        <tr>
                            <td style="width:300px; max-width: 300px; padding: 0">&nbsp;</td>
                        </tr>
                    </tbody>
                </table>
            </td>
        </tr>
        `
        : `<tr>
              <td colspan="4">&nbsp;</td>
           </tr>`;

    return (`
    <html lang="en"><head>
    <meta charset="UTF-8">
    <title>Tax Invoice</title>
    <style>
        @import url(https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wdth,wght@0,62.5..100,100..900;1,62.5..100,100..900&display=swap);table.watermark{background:url('mobile.webp') center center no-repeat}.bordered_cell,.patient_details_table tr th{text-align:left;font-size:16px}body{margin:0;padding:0;font-family:"Cambria",serif}a,td a{text-decoration:none!important;color:#009688!important}.bordered_cell{border:1px solid #cfcfcf;padding:5px 0 5px 10px}.imw_text_1{color:teal}@page{size:A4;margin:25px}@media print{.imw_text_1{color:teal}.bordered_cell{border:1px solid #cfcfcf;text-align:left;font-size:16px;padding:5px 0 5px 10px}table{-webkit-print-color-adjust:exact}a,td a{text-decoration:none!important;color:#009688!important}table.watermark{background:url('mobile.webp') center center no-repeat}}
    </style>
</head>
<body>
    <table class="watermark" role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" align="center" style="width:100%;max-width:600px ">
        <tbody>
            <tr>
                <td align="left" valign="top">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" align="left">
                        <tbody>
                            <tr>
                                <td align="left" valign="top" style="padding:40px 40px 34px 40px">
                                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" align="left">
                                        <tbody>
                                            <tr>
                                                <td align="left" valign="top">
                                                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="width: 210mm;">
                                                        <tbody>
                                                            <tr>
                                                                <td align="left" valign="middle" width="40%" height="auto" style="padding-top:0px;padding-bottom:0px">
                                                                    <a href="https://medicalwellness.in/" rel="noreferrer">
                                                                        <img src="${logo}" style="display:block" width="200" height="auto">
                                                                    </a>
                                                                </td>
                                                                <td align="right" valign="middle" width="60%" height="auto" style="padding-top:0px;vertical-align: middle; padding-bottom:0px;">
                                                                    <strong style="font-size: 25px; font-weight:800;">TAX </br> INVOICE</strong>
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 10px 0 10px 0px;"></td>
                                            </tr>

                                            <tr>
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">

                                                        <tbody><tr>
                                                            <th align="left" valign="top" colspan="4" style="font-size:18px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">PATIENT/CUSTOMER DETAILS</strong>
                                                            </th>
                                                        </tr>

                                                        <tr>
                                                            <td>
                                                                <table id="section-1" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
    <tbody style="background: #f2f2f2;">
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">&nbsp;</td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">&nbsp;</td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">
                <strong>Invoice To :</strong> ${rowData.patient_name ? rowData.patient_name : '&emsp;'}
            </td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>Invoice No.:</strong> ${rowData.matched_invoice_number ? rowData.matched_invoice_number + '-' + rowData.unique_invoice_no : '&emsp;'}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">
                <strong>Reg No.:</strong> ${rowData.patient_id ? rowData.patient_id : '&emsp;'}
            </td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>Invoice Date :</strong> ${newDate}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">
                <strong>State :</strong> ${rowData.service_state ? rowData.service_state : '&emsp;'}, <strong>State Code :</strong> ${rowData.state_code ? rowData.state_code : '&emsp;'}
            </td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>Service :</strong> ${rowData.service_invoice ? rowData.service_invoice : '&emsp;'}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">
                <strong>GST No.:</strong> ${rowData.GST_No ? rowData.GST_No : '&emsp;'}
            </td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>SAC/HSN CODE :</strong> ${rowData.SAC_HSN_Code ? rowData.SAC_HSN_Code : '&emsp;'}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">
                <strong>Address :</strong> ${rowData.patient_address ? rowData.patient_address : '&emsp;'}
            </td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>Mode of Payment :</strong> ${rowData.mode_of_payment ? rowData.mode_of_payment : '&emsp;'}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;" colspan="1"></td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">
                <strong>Currency :</strong> ${rowData.currency ? rowData.currency : '&emsp;'}
            </td>
        </tr>
        <tr>
            <td style="width:300px; max-width: 300px; padding-left: 10px; padding-right: 10px;">&nbsp;</td>
            <td style="width:300px; max-width: 300px; text-align: right; padding-left: 10px; padding-right: 10px;">&nbsp;</td>
        </tr>
    </tbody>
</table>

                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <td>
                                                                <table id="section-2" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
  <thead style="background: #009880; color: #fff;">
    <tr>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">#</th>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">Service Detail</th>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">Start Date</th>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">End Date</th>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">Charge</th>
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">Discount</th>
      ${rowData.CGST && rowData.SGST
            ? `
          <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">CGST</th>
          <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">SGST</th>
        ` : ''}
      ${rowData.IGST
            ? `
          <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">IGST</th>
        ` : ''}
      <th style="border: 1px solid #d9d9d9;" align="center" valign="middle">Charges ${rowData.currency ? `(${rowData.currency})` : '&emsp;'}</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="border: 1px solid #d9d9d9;" align="center" valign="middle">1</td>
      <td style="border: 1px solid #d9d9d9;" align="left" valign="middle">Attendant-${rowData.attendant ? rowData.attendant : '&emsp;'}</td>
      <td style="border: 1px solid #d9d9d9;" align="left" valign="middle">${date}</td>
      <td style="border: 1px solid #d9d9d9;" align="left" valign="middle">${enddate}</td>
      <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.fee ? rowData.fee : '&emsp;'}</td>
      <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.discount ? rowData.discount : '00.00'}</td>
      ${rowData.CGST && rowData.SGST
            ? `
          <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.CGST ? rowData.CGST : '&emsp;'}</td>
          <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.SGST ? rowData.SGST : '&emsp;'}</td>
        ` : ''}
      ${rowData.IGST
            ? `
          <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.IGST ? rowData.IGST : '&emsp;'}</td>
        ` : ''}                                    
      <td style="border: 1px solid #d9d9d9;" align="right" valign="middle">${rowData.total ? rowData.total : '&emsp;'}</td>
    </tr>
  </tbody>
  <tfoot style="background:#d9d9d9;">
    <tr>
      <td colspan="${rowData.CGST && rowData.SGST ? '8' : '7'}" valign="middle" style="border: 1px solid #d9d9d9; text-align: right; border-right: 1px solid #bbbb !important;">
        <strong>Invoice Amount</strong>
      </td>
      <td align="right" valign="middle" style="border: 1px solid #d9d9d9;">
        <strong>${rowData.total ? rowData.total : '&emsp;'}</strong>
      </td>
    </tr>
  </tfoot>
</table>

                                                            </td>
                                                        </tr>

                                                        ${contactSection}

<tr>
    <td>
        <table id="section-3" cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
            <thead style="background: #009880; color: #fff;">
                <tr>
                    <th style="border: 1px solid #d9d9d9; width:300px; max-width: 300px; padding: 10px; text-align: left;">
                        <strong>Registered Address &amp; GST Details</strong>
                    </th>
                    <th style="border: 1px solid #d9d9d9; width:300px; max-width: 300px; padding: 10px; text-align: left;">
                        <strong>Bank Details</strong>
                    </th>
                </tr>
            </thead>
            <tbody style="background: #f2f2f2;">
                <tr>
                    <td style="border: 1px solid #d9d9d9; width:300px; max-width: 300px; padding: 10px;">
                        ${text === 'tax' ? rowData.tax_reg_adrress : rowData.invoice_reg_adrress}
                    </td>
                    <td style="border: 1px solid #d9d9d9; width:300px; max-width: 300px; padding: 10px; text-align: left;">
                        ${rowData.bank_detail ? rowData.bank_detail : '&emsp;'}
                    </td>
                </tr>
            </tbody>
        </table>
    </td>
</tr>

                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>

                                                        <tr>
                                                            <td>
                                                                <table cellpadding="0" cellspacing="0" style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="imw_text_1" style="font-weight: 800; font-size: 14px; padding-bottom: 5px;">CORPORATE OFFICE</td>
                                                                    </tr>
                                                                    <tr>
                                                                        <td font-size: 1.2em; color: #000;">${rowData.corporate_adrress ? rowData.corporate_adrress : '&emsp;'}</td>
                                                                    </tr>
                                                                    
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        
                                                    </tbody></table>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </td>
            </tr>
        </tbody>
    </table>                                   

</body>
</html>
    `);
};
export default GeneratePDF;
