// PdfGenerator.js
import logo from '../../assets/pdfImg/iMW-logo-png.png';

import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.entry'; // 👈 Just import, don't assign
pdfjsLib.GlobalWorkerOptions.workerSrc = window.location.origin + '/node_modules/pdfjs-dist/build/pdf.worker.js';

const GeneratePDF = async (rowData) => {
    const { invetition_date, invetition_attendant, invetition_paragraph, patient_passport_number, hospital_id, attendant_only, patient_passport_photo, company_whatsapps, company_contact,
        company_address,
        company_website,
        company_email,
        company_name, patient_hospital_id, invitationFor, patient_visa_number, patient_visa_photo, patient_upload_photo } = rowData;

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
    const visitingDate = formatDate(invetition_date);

    const additionalInformation = invetition_paragraph
        ? invetition_paragraph
        : 'No information available.';

    // Generate attendants' HTML rows
    const attendantsHtml = invitationFor !== 'Patient' && invetition_attendant.length > 0 && invetition_attendant.map((attendant, index) => `
     <tr>
         <th style="width:130px; max-width: 130px;">Attendant - ${index + 1}</th>
         <td style="width:320px; max-width: 320px;">
             <table style="border-collapse: collapse; width: 100%;">
                 <tr>
                     <td class="bordered_cell" style="width: 100%;">${attendant.attendant ? attendant.attendant : '&emsp;'}</td>
                 </tr>
             </table>
         </td>
         <th rowspan="2" style="width:170px; max-width: 170px; padding-left:20px;">Passport No.</th>
         <td rowspan="2" style="width:140px; max-width: 140px;">
             <table style="border-collapse: collapse; width: 100%;">
                 <tr>
                     <td class="bordered_cell" style="width: 100%;">${attendant.passportNo ? attendant.passportNo : '&emsp;'}</td>
                 </tr>
             </table>
         </td>
     </tr>
     <tr>
         <th style="width:130px; max-width: 130px;">Relationship</th>
         <td style="width:320px; max-width: 320px;">
             <table style="border-collapse: collapse; width: 100%;">
                 <tr>
                     <td class="bordered_cell" style="width: 100%;">${attendant.relation ? attendant.relation : '&emsp;'}</td>
                 </tr>
             </table>
         </td>
     </tr>
     <tr>
         <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
     </tr>
 `).join(''); // Convert array to a string and join it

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

    const attachmentsHTML = (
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

                // ✅ Prevent blank page (return nothing if no valid urls)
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
            patient_visa_photo.map(async (item, index) => {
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
                            // urls.push(`https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`);
                            const base64 = await fetchDriveImageAsBase64(fileId);
                            urls.push(base64);
                        } else if (fileType === 'application/pdf') {
                            try {
                                const pdfRes = await fetch(`https://api.imwcrm.in/fetch-google-pdf?fileId=${fileId}`);

                                if (!pdfRes.ok) {
                                    throw new Error(`Failed to fetch PDF from Drive: ${pdfRes.status}`);
                                }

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
    ).join('');

    const attachmentsHTMLDocs = invitationFor !== 'Patient' ? (
        await Promise.all(
            invetition_attendant.map(async (attendant, index) => {
                if (!attendant.docs || attendant.docs.length === 0) {
                    return '';
                }

                const allDocHTML = await Promise.all(
                    attendant.docs.map(async (item) => {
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
                                    // urls.push(`https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`);
                                    const base64 = await fetchDriveImageAsBase64(fileId);
                                    urls.push(base64);
                                } else if (fileType === 'application/pdf') {
                                    try {
                                        const pdfRes = await fetch(`https://api.imwcrm.in/fetch-google-pdf?fileId=${fileId}`);

                                        if (!pdfRes.ok) {
                                            throw new Error(`Failed to fetch PDF from Drive: ${pdfRes.status}`);
                                        }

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
                );

                return `
        <tr>
          <td colspan="4" style="text-align: center;">
            ${allDocHTML.join('')}
          </td>
        </tr>
      `;
            })
        )
    ).join('') : '';

    const attachmentsUploadReplyHTML = patient_upload_photo && patient_upload_photo.length > 0
        ? (
            await Promise.all(
                patient_upload_photo.map(async (item, index) => {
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
        ).join('')
        : '';

    // Combine all attachment HTML sections
    const completeHTML = attachmentsHTML + attachmentsVisaHTML + attachmentsHTMLDocs + attachmentsUploadReplyHTML;

    return (`
   <html lang="en"><head>
    <meta charset="UTF-8">
    <title>Invitation-${rowData.patient_id}-${rowData.patient_name}-${rowData.patient_department}-${rowData.patient_country}</title>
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
                                                                    <strong style="font-size: 20px; font-weight:800;">REQUEST VISA INVITATION LETTER</strong><br>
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
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">HOSPITAL DETAILS</strong>
                                                            </th>
                                                        </tr>

                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Hospital Name</th>
                                                            <td style="width:280px; max-width: 280px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.invetition_hospital ? rowData.invetition_hospital : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th class="imw_text_1" style="width:170px; max-width: 170px; padding-left:20px;">Patient Hospital ID
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(Hospital)</p>
                                                            </th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${patient_hospital_id ? patient_hospital_id : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Doctor Name</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.doctor_name ? "Dr. " + rowData.doctor_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Department
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(Specialty)</p>
                                                            </th>
                                                            <td style="width:140px; max-width: 140px;">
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
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">
                                                        <tbody><tr>
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">PATIENT/ATTENDANT VISIT DATE &amp; STAY</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Visit Date</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 33.3%;">${visitingDate.day ? visitingDate.day : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 33.3%;">${(visitingDate.month && !['Invalid Date', ''].includes(visitingDate.month)) ? visitingDate.month : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 33.3%;">${visitingDate.year ? visitingDate.year : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style=" width:170px; max-width: 170px; padding-left:20px;">Expected Length of Stay</th>
                                                            <td style="">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.lengthofstay ? rowData.lengthofstay : '&emsp;'}</td>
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
                                                            <th align="left" valign="top" colspan="1" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">PATIENT DETAILS</strong>
                                                            </th>
                                                            <th align="right" valign="top" colspan="3" style="font-size:16px;line-height:24px;color:#FF0000;padding-bottom:10px;padding-left:100px;">
                                                                <strong style="font-weight:800;">Note:</strong>
                                                                 ${invitationFor === 'Patient'
            ? 'VIL is required of the patient only.'
            : invitationFor === 'Attendant'
                ? 'VIL is required for the attendant. The patient has a valid visa.'
                : invitationFor === 'Patient & Attendant'
                    ? 'VIL is required for patient and attendant.'
                    : ''
        }    
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Patient Name</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_name ? rowData.patient_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Passport No.</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_passport_number ? rowData.patient_passport_number : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Patient Reg. No
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(IMW)</p></th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_id ? rowData.patient_id : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Visa No.</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_visa_number ? rowData.patient_visa_number : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>

                                                         <tr>
                                                            <th style="width:130px; max-width: 130px;">Email ID</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_email ? rowData.patient_email : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Country</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_country ? rowData.patient_country : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Phone No.</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_mobile ? rowData.patient_mobile : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Nearby Indian Embassy</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.embassy ? rowData.embassy : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                         <tr>
                                                            <th style="width:130px; max-width: 130px;">Address</th>
                                                            <td style="width:320px; max-width: 320px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${rowData.patient_address ? rowData.patient_address : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">No. of Visitors</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">
                                                                            ${rowData.invitationFor !== 'Patient' ? (rowData.invetition_attendant.length ? rowData.invetition_attendant.length + 1 : 1) : '&emsp;'}
                                                                        </td>
                                                                    </tr>
                                                                    </tbody>
                                                                </table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>
                                                    </tbody></table>
                                                </td>
                                            </tr>

                                            <tr>
                                                <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                    <strong class="imw_text_1" style="font-weight:800;">ATTENDANT DETAILS</strong>
                                                </th>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">
                                                            <tbody>
                                                               ${attendantsHtml}
                                                            </tbody>
                                                    </table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;padding-top:15px">
                                                    <strong class="imw_text_1" style="font-weight:800;">TREATMENT PLANT, COST & OTHER INFORMATION (If any)</strong>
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
                                                    <strong class="imw_text_1" style="font-weight:800;">REFER ATTACHMENT</strong>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td align="left" valign="top" style="font-size:16px;line-height:24px;color:#414347;">
                                                    <p style="margin:0;">
                                                        Patient Medical Reports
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
    ${completeHTML} <!-- Append the attachment HTML here -->
</body>
</html>
    `);
};
export default GeneratePDF;