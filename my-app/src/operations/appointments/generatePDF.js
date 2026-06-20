// PdfGenerator.js
import logo from '../../assets/pdfImg/iMW-logo-png.png';

import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.entry'; // 👈 Just import, don't assign
pdfjsLib.GlobalWorkerOptions.workerSrc = window.location.origin + '/node_modules/pdfjs-dist/build/pdf.worker.js';

const GeneratePDF = async (rowData) => {
    const { patient_dob, doctor_date, hospital_id, patient_passport_photo, patient_visa_photo, company_whatsapps, company_contact, appointment_paragraph,
        company_address,
        company_website,
        company_email,
        company_name,
        patient_hospital_id, patient_upload_photo } = rowData;

    // Function to format a date into day, month, year, and time
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'short' }); // e.g., "Aug"
        const year = date.getFullYear();

        // Format hours and minutes
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0'); // e.g., "05"
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        hours = hours.toString().padStart(2, '0'); // e.g., "09" or "01"

        return { day, month, year, time: `${hours}:${minutes} ${ampm}` };
    };

    // Format both dates
    const patientDOB = formatDate(patient_dob);
    const doctorDate = formatDate(doctor_date);

    //convert file to base 64
    const convertFileToBase64 = (file) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (err) => reject(err);
        });
    //one pdf having multiple pages
    const renderPDFtoImages = async (arrayBuffer) => {
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const images = [];

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2 });
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport }).promise;
            images.push(canvas.toDataURL());
        }

        return images;
    };
    // Instead of Drive thumbnail, fetch and convert image to base64
    async function fetchDriveImageAsBase64(fileId) {
        const res = await fetch(`https://api.imwcrm.in/fetch-google-image?fileId=${fileId}`);
        const blob = await res.blob();
        return await convertFileToBase64(new File([blob], 'image.jpg', { type: blob.type }));
    }

    const additionalInformation = appointment_paragraph || 'No information available.';

    // ✅ Passport attachments
    const attachmentsPassportHTML = (
        await Promise.all(
            patient_passport_photo.map(async (item) => {
                let fileType = '';
                let urls = [];

                try {
                    if (item instanceof File) {
                        fileType = item.type;
                        if (fileType.startsWith('image')) {
                            const imgUrl = await convertFileToBase64(item);
                            urls.push(imgUrl);
                        } else if (fileType === 'application/pdf') {
                            const arrayBuffer = await item.arrayBuffer();
                            const images = await renderPDFtoImages(arrayBuffer);
                            urls.push(...images);
                        }
                    } else if (typeof item === 'object' && item.url && item.type) {
                        fileType = item.type;
                        const driveMatch = item.url.match(/\/d\/([^/]+)/);
                        const fileId = driveMatch ? driveMatch[1] : null;
                        if (!fileId) return '';

                        if (fileType.startsWith('image')) {
                            const base64 = await fetchDriveImageAsBase64(fileId);
                            urls.push(base64);
                        } else if (fileType === 'application/pdf') {
                            try {
                                const pdfRes = await fetch(`https://api.imwcrm.in/fetch-google-pdf?fileId=${fileId}`);
                                if (!pdfRes.ok) throw new Error(`Failed to fetch PDF from Drive: ${pdfRes.status}`);

                                const arrayBuffer = await pdfRes.arrayBuffer();
                                const images = await renderPDFtoImages(arrayBuffer);
                                urls.push(...images);
                            } catch (error) {
                                console.warn('PDF fetch error for Drive file:', error);
                            }
                        }
                    }
                } catch (err) {
                    console.warn('Attachment render error:', err);
                }

                // ✅ Skip if no images
                if (!urls.length) return '';

                return urls
                    .map(
                        (src, imgIndex) => `
      <div style="
        page-break-before: always;
        width: 210mm;
        height: 297mm;
        display: flex;
        justify-content: center;
        align-items: center;
      " key=${imgIndex}>
        <img 
          src="${src}" 
          style="max-width: 100%; max-height: 100%; object-fit: contain;" 
        />
      </div>
    `
                    )
                    .join('');
            })
        )
    ).filter(Boolean).join('');

    const attachmentsVisaHTML = (
        await Promise.all(
            patient_visa_photo.map(async (item) => {
                let fileType = '';
                let urls = [];

                try {
                    if (item instanceof File) {
                        fileType = item.type;
                        if (fileType.startsWith('image')) {
                            const imgUrl = await convertFileToBase64(item);
                            urls.push(imgUrl);
                        } else if (fileType === 'application/pdf') {
                            const arrayBuffer = await item.arrayBuffer();
                            const images = await renderPDFtoImages(arrayBuffer);
                            urls.push(...images);
                        }
                    } else if (typeof item === 'object' && item.url && item.type) {
                        fileType = item.type;
                        const driveMatch = item.url.match(/\/d\/([^/]+)/);
                        const fileId = driveMatch ? driveMatch[1] : null;
                        if (!fileId) return '';

                        if (fileType.startsWith('image')) {
                            const base64 = await fetchDriveImageAsBase64(fileId);
                            urls.push(base64);
                        } else if (fileType === 'application/pdf') {
                            try {
                                const pdfRes = await fetch(`https://api.imwcrm.in/fetch-google-pdf?fileId=${fileId}`);
                                if (!pdfRes.ok) throw new Error(`Failed to fetch PDF from Drive: ${pdfRes.status}`);

                                const arrayBuffer = await pdfRes.arrayBuffer();
                                const images = await renderPDFtoImages(arrayBuffer);
                                urls.push(...images);
                            } catch (error) {
                                console.warn('PDF fetch error for Drive file:', error);
                            }
                        }
                    }
                } catch (err) {
                    console.warn('Attachment render error:', err);
                }

                // ✅ Skip if no images
                if (!urls.length) return '';

                return urls
                    .map(
                        (src, imgIndex) => `
      <div style="
        page-break-before: always;
        width: 210mm;
        height: 297mm;
        display: flex;
        justify-content: center;
        align-items: center;
      " key=${imgIndex}>
        <img 
          src="${src}" 
          style="max-width: 100%; max-height: 100%; object-fit: contain;" 
        />
      </div>
    `
                    )
                    .join('');
            })
        )
    ).filter(Boolean).join('');

    const attachmentsUploadReplyHTML =
        patient_upload_photo && patient_upload_photo.length > 0
            ? (
                await Promise.all(
                    patient_upload_photo.map(async (item) => {
                        let fileType = '';
                        let urls = [];

                        try {
                            if (item instanceof File) {
                                fileType = item.type;
                                if (fileType.startsWith('image')) {
                                    const imgUrl = await convertFileToBase64(item);
                                    urls.push(imgUrl);
                                } else if (fileType === 'application/pdf') {
                                    const arrayBuffer = await item.arrayBuffer();
                                    const images = await renderPDFtoImages(arrayBuffer);
                                    urls.push(...images);
                                }
                            }
                        } catch (err) {
                            console.warn('Attachment render error:', err);
                        }

                        // ✅ Skip if no images
                        if (!urls.length) return '';

                        return urls
                            .map(
                                (src, imgIndex) => `
      <div style="
        page-break-before: always;
        width: 210mm;
        height: 297mm;
        display: flex;
        justify-content: center;
        align-items: center;
      " key=${imgIndex}>
        <img 
          src="${src}" 
          style="max-width: 100%; max-height: 100%; object-fit: contain;" 
        />
      </div>
    `
                            )
                            .join('');
                    })
                )
            ).filter(Boolean).join('')
            : '';

    // ✅ Combine all
    const attachmentsHTML = attachmentsPassportHTML + attachmentsVisaHTML + attachmentsUploadReplyHTML;

    return (`
    <html lang="en"><head>
    <meta charset="UTF-8">
    <title>Appointment-${rowData.patient_id}-${rowData.patient_name}-${rowData.patient_department}-${rowData.patient_country}</title>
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
                                                                <td align="right" width="60%" height="auto" style="padding-top:0px;vertical-align: bottom; padding-bottom:18px;">
                                                                    <strong style="font-size: 20px; font-weight:800;">REQUEST DOCTORS APPOINTMENT</strong><br>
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
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">PATIENT DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:115px; max-width: 115px;">Patient Name</th>
                                                            <td style="width:280px; max-width: 280px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_name ? rowData.patient_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:150px; max-width: 150px; padding-left:20px;">Patient Reg No.
                                                                <p style="font-size: 10px; color: #000;margin: -4px 0 0 0;">(IMW)</p>
                                                            </th>
                                                            <td style="width:150px; max-width: 150px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_id ? rowData.patient_id : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>Age</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                     <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 23%;">${rowData.patient_age ? rowData.patient_age + ' Yr' : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 22%;">${rowData.patient_month ? rowData.patient_month + ' Mo' : '&emsp;'}</td>
                                                                        <td></td>
                                                                        <td></td>
                                                                        <td></td>
                                                                        <td></td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="padding-left:20px;" class="imw_text_1">Patient Hospital ID
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(Hospital)</p></th>
                                                            
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${patient_hospital_id ? patient_hospital_id : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>Gender</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 45%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 50%;">${rowData.patient_gender ? rowData.patient_gender : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="padding-left:20px;">Country</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_country ? rowData.patient_country : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>Height</th>
                                                            <td style="padding-right: 0px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 44%;">${rowData.patient_height ? rowData.patient_height + ' cm' : '&emsp;'}</td>
                                                                        <td style="width: 55%;">&nbsp;</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="padding-left:20px;">Weight</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td style="width: 50%;">
                                                                            <table style="border-collapse: collapse; width: 50%;">
                                                                                <tbody><tr><td class="bordered_cell">${rowData.patient_weight ? rowData.patient_weight + ' kg' : '&emsp;'}</td>
                                                                            </tr></tbody></table>
                                                                        </td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>
                                                    </tbody></table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">
                                                        <tbody><tr>
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">APPOINTMENT DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:115px; max-width: 115px;">Doctor Name</th>
                                                            <td style="width:280px; max-width: 280px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.doctor_name ? "Dr. " + rowData.doctor_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:145px; max-width: 145px; padding-left:20px;">Hospital Name</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.hospital_name ? rowData.hospital_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>Appointment<br>Date &amp; Time</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 18%;">${doctorDate.day ? doctorDate.day : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 18%;">${doctorDate.month ? doctorDate.month : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 23%;">${doctorDate.year ? doctorDate.year : '&emsp;'}</td>
                                                                        <td style="width: 2%;">&nbsp;</td>
                                                                        <td class="bordered_cell" style="width: 36%;">${doctorDate.time ? doctorDate.time : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="padding-left:20px;">Department</th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_department ? rowData.patient_department : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>
                                                    </tbody></table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;padding-top:15px">
                                                    <strong class="imw_text_1" style="font-weight:800;">ADDITIONAL INFORMATION (If any)</strong>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;">
                                                    <p>
                                                      ${additionalInformation}
                                                    </p>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;padding-top:15px">
                                                    <strong class="imw_text_1" style="font-weight:800;">REFER ATTACHED</strong>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;">
                                                    <p style="margin:0;">
                                                        Patient Report/ Passport Attached
                                                    </p>
                                                </td>
                                            </tr>

                                             <!-- Only show footer on the first page -->
                                            <tr>
                                                <td>
                                                    <div style="bottom: 0; width: 100%; font-size: 14px; padding: 10px 0; border-top: 1px solid #a2a2a2; margin: 20px 0 10px 0px;color:#414347; font-family: Cambria;">
                                                        <p>Referred by:<br>
                                                        <a href="javascript:void(0);">${company_name}</a><br>
                                                        ${company_address}<br>
                                                        Call/WhatsApp: ${company_whatsapps.map(w => w.whatsapp).join(', ')}<br> 
                                                        Phone No. ${company_contact}<br>
                                                        Website: <a href="https://www.medicalwellness.in">${company_website}</a><br>
                                                        Email: <a href="mailto:medicalwellness.in@gmail.com">${company_email}</a></p>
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
    ${attachmentsHTML} <!-- Append the attachment HTML here -->
</body>
</html>
    `);
};
export default GeneratePDF;
