// PdfGenerator.js
import logo from '../assets/pdfImg/iMW-logo-png.png';

const GeneratePDF = () => {
    return (`
    <html lang="en"><head>
    <meta charset="UTF-8">
    <title>GUIDELINES</title>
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
                                                                <td align="left" valign="top" width="40%" height="auto" style="padding-top:0px;padding-bottom:0px">
                                                                    <a href="https://medicalwellness.in/" rel="noreferrer">
                                                                        <img src=${logo} style="display:block" width="200" height="auto">
                                                                    </a>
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
                                                        <tbody>
                                                        <tr>
                                                            <p className="">Step 1. Click the "Choose File" button and select the .xlsx file containing your leads from your local computer.</p>
                                                            <p className="">Step 2. Ensure that the selected file name appears in the input field and that the file is in .xlsx format.</p>
                                                            <p className="">Step 3. Click the "Import Data" button to upload and import the leads into the CRM.</p>
                                                            <p className="">Step 4. Wait for the confirmation message indicating that the leads have been successfully imported.</p>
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
