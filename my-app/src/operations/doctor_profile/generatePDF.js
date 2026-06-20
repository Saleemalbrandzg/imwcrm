// PdfGenerator.js
import logo from '../../assets/pdfImg/iMW-logo-png.png';
import doctorImg from '../../assets/img/profiles/doctor_profile.png';

const GeneratePDF = (rowData) => {
    const { doctor_hospital, doctor_name, doctor_id, doctor_speciality, department, doctor_mobile, doctor_email, hospital_id, doctor_about, doctor_pic } = rowData;

    const additionalInformation = doctor_about
        ? doctor_about
        : 'No information available.';

    return (`<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>DOCTORS PROFILE</title>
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
                                                                        <img src="https://medicalwellness.in/wp-content/uploads/2024/07/crm-logo.png" style="display:block" width="200" height="auto">
                                                                    </a>
                                                                </td>
                                                                <td align="right" width="60%" height="auto" style="padding-top:0px;vertical-align: bottom; padding-bottom:18px;">
                                                                    <strong style="font-size: 20px; font-weight:800;">DOCTOR PROFILE</strong>
                                                                    <br>
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="4">
                                                    <hr style="border-top:1px solid #a2a2a2; margin: 10px 0 10px 0px;">
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">
                                                        <tbody><tr>
                                                            <td colspan="4">
                                                                <table width="100%">
                                                                    <tbody><tr><td width="70%">
                                                                        <table width="100%">
                                                                          <tbody><tr>
                                                                            <th align="left" valign="top" colspan="2" style="font-size:18px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                                    <strong class="imw_text_1" style="font-weight:800;">${doctor_hospital ? "Dr. " + doctor_name : '&emsp;'}</strong>
                                                                                </th>
                                                                          </tr>
                                                                          <tr>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"><strong>Hospital:</strong></td>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;">${doctor_hospital ? doctor_hospital : '&emsp;'}</td>
                                                                          </tr>
                                                                          <tr>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"><strong>Department:</strong></td>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;">${department ? department.join(', ') : '&emsp;'}</td>
                                                                          </tr>
                                                                          <tr>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"><strong>Experience:</strong></td>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;">${rowData.doctor_experience ? rowData.doctor_experience + '+' + ' Years' : '&emsp;'}</td>
                                                                          </tr>
                                                                          <tr>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"><strong>Qualification:</strong></td>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"> ${rowData.doctor_qualification ? rowData.doctor_qualification : '&emsp;'}</td>
                                                                          </tr>
                                                                          <tr>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"><strong>Speciality:</strong></td>
                                                                             <td align="left" valign="top" style="font-size:16px; color:#414347;"> ${rowData.doctor_speciality ? rowData.doctor_speciality : '&emsp;'}</td>
                                                                          </tr>
                                                                        </tbody></table>

                                                                    </td>
                                                                    <td width="30%" style="vertical-align: top;">
                                                                        <img class="gradient-border" src="${doctor_pic ? doctor_pic : doctorImg}" style="position:relative;width:215px;height:215px;border-radius:50%;background:linear-gradient(to right,#00af89 20%,#008b74 40%,#006661 60%,#003a4e 80%,#104099 100%);;padding:5px;">
                                                                    </td>
                                                                </tr></tbody></table>
                                                            </td>
                                                        </tr>
                                                    </tbody></table>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td align="left" valign="top" style="font-size:18px;line-height:24px;color:#414347;padding-top:15px">
                                                    <strong class="imw_text_1" style="font-weight:800;">ABOUT DOCTOR</strong>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px; color:#414347;">
    <p>
        ${additionalInformation}
    </p>
</td>

                                            </tr>

                                            <!-- Only show footer on the first page -->
                                            <tr>
                                                <td>
                                                    <div style="bottom: 0; width: 100%; font-size: 14px; padding: 10px 0; border-top: 1px solid #a2a2a2; margin: 20px 0 10px 0px;color:#414347; font-family: Cambria;">
                                                        <p>Referred by:
                                                            <br>
                                                            <a href="javascript:void(0);">${rowData.company_name}</a>
                                                            <br> ${rowData.company_address}
                                                            <br> Call/WhatsApp: ${rowData.company_whatsapps.map(w => w.whatsapp).join(', ')}
                                                            <br> Phone No. ${rowData.company_contact}
                                                            <br> Website: <a href="https://www.medicalwellness.in">${rowData.company_website}</a>
                                                            <br> Email: <a href="mailto:medicalwellness.in@gmail.com">${rowData.company_email}</a></p>
                                                    </div>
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
