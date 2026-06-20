// PdfGenerator.js
import logo from '../../assets/pdfImg/iMW-logo-png.png';
import pdfLogo from '../../assets/pdfImg/pdfIcon.png';

import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.entry'; // 👈 Just import, don't assign
pdfjsLib.GlobalWorkerOptions.workerSrc = window.location.origin + '/node_modules/pdfjs-dist/build/pdf.worker.js';

const GeneratePDF = async (rowData) => {
    const {
        pickdrop_date,
        pickdrop_hospital,
        pickdrop_from,
        pickdrop_to,
        pickdrop_noOfPatient,
        pickdrop_paragraph,
        pickdrop_wheelchair,
        pickdrop_ambulance,
        pickdrop_attendant,
        upload_ticket,
        patient_id,
        patient_name,
        patient_mobile,
        contact_person_mobile,
        hospital_id,
        driver_name,
        driver_mobile,
        assistant_mobile,
        attendant,
        patient_department,
        company_whatsapps,
        company_address,
        company_website,
        company_email,
        company_name,
        company_contact,
        patient_hospital_id,
        patient_upload_photo
    } = rowData;

    console.log("upload_ticket:", upload_ticket);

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

        return { day, month, year, time: `${hours}:${minutes}${ampm}` };
    };
    // Format both dates
    const pickdropDate = formatDate(pickdrop_date);

    const additionalInformation = pickdrop_paragraph
        ? pickdrop_paragraph
        : 'No information available.';

    // Generate attendants' HTML rows
    const attendantsHtml = attendant && attendant.length > 0
        ? attendant.reduce((html, ele, index) => {
            // For every even index (0, 2, 4, ...), start a new row
            if (index % 2 === 0) {
                html += `
    <tr>
        <th style="width:130px; max-width: 130px;">Attendant - ${index + 1}</th>
        <td style="width:250px; max-width: 250px;">
            <table style="border-collapse: collapse; width: 100%;">
                <tbody>
                    <tr>
                        <td class="bordered_cell" style="width: 100%;">${ele.name}</td>
                    </tr>
                </tbody>
            </table>
        </td>
    `;

                // If there is a next attendant (odd index), add it to the same row
                if (attendant[index + 1]) {
                    html += `
        <th style="width:170px; max-width: 170px; padding-left:20px;">Attendant - ${index + 2}</th>
        <td>
            <table style="border-collapse: collapse; width: 240px;">
                <tbody>
                    <tr>
                        <td width="100%" class="bordered_cell">${attendant[index + 1].name}</td>
                    </tr>
                </tbody>
            </table>
        </td>
        </tr>
        `;
                } else {
                    // Close the row if there's no next attendant
                    html += `</tr>`;
                }
            }
            return html;
        }, '')
        : '&emsp;';

    // Ticket attachments
    const ticketUploadHTML = Array.isArray(upload_ticket) && upload_ticket.length > 0
        ? (
            await Promise.all(
                upload_ticket.map(async (item, index) => {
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

    // Generate HTML for patient uploaded photos
    const attachmentsUploadReplyHTML = patient_upload_photo && patient_upload_photo.length > 0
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

                    //  Prevent blank pages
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

    return (`
  <html lang="en"><head>
    <meta charset="UTF-8">
    <title>Pick and Drop-${patient_id}-${patient_name}-${patient_department}-${rowData.patient_country}</title>
    <style>
        @import url(https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wdth,wght@0,62.5..100,100..900;1,62.5..100,100..900&display=swap);table.watermark{background:url('mobile.webp') center center no-repeat}.bordered_cell,.patient_details_table tr th{text-align:left;font-size:16px}body{margin:0;padding:0;font-family:"Cambria",serif}a,td a{text-decoration:none!important;color:#009688!important}.bordered_cell{border:1px solid #cfcfcf;padding:5px 0 5px 10px}.imw_text_1{color:teal}@page{size:A4;margin:25px}@media print{.imw_text_1{color:teal}.bordered_cell{border:1px solid #cfcfcf;text-align:left;font-size:16px;padding:5px 0 5px 10px}table{-webkit-print-color-adjust:exact}a,td a{text-decoration:none!important;color:#009688!important}table.watermark{background:url('mobile.webp') center center no-repeat}}
    </style>
</head>
<body>
    <table class="watermark" role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" align="center" style="width:100%;max-width:600px">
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
                                                                    <strong style="font-size: 20px; font-weight:800;">REQUEST PICK AND DROP</strong><br>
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
                                                                <strong class="imw_text_1" style="font-weight:800;">PICK UP &amp; DROP DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Date &amp; Time</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 18%;">${pickdropDate.day ? pickdropDate.day : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 18%;">${(pickdropDate.month && !['Invalid Date', ''].includes(pickdropDate.month)) ? pickdropDate.month : '&emsp;'}</td>
                                                                        <td class="bordered_cell" style="width: 23%;">${pickdropDate.year ? pickdropDate.year : '&emsp;'}</td>
                                                                        <td style="width: 2%;">&nbsp;</td>
                                                                        <td class="bordered_cell" style="width: 36%;">${pickdropDate.time ? pickdropDate.time : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Ticket
                                                            </th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 240px;">
                                                                    <tbody><tr>
                                                                        <td width="10%">
                                                                        <img src="${pdfLogo}" style="display:block; width:20px; height:30px; margin-right:7px;" />
                                                                        </td>
                                                                         <td width="90%">
Ticket Attached
</td>
                                                                        </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                       
                                                         <tr>
                                                          <tr>
                                                            <th style="width:130px; max-width: 130px;">Pickup Point</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%; height: 95px;">${rowData.pickdrop_from_address ? rowData.pickdrop_from_address : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Drop Point</th>
                                                            <td style="width:140px; max-width: 140px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 240px; height: 95px;">${rowData.pickdrop_to_address ? rowData.pickdrop_to_address : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                          </tr>
                                                        </tr>

                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Google Map</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="" style="width: 100%;">
                                                                       <a target="_blank" href='${rowData.clicked === 'true'
            ? `${rowData.gps_link_from}`
            : `${rowData.gps_link_from}`
        }' style="text-decoration: underline !important;">
                                                                                  View Map
                                                                              </a>
                                                                        </td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>

                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Google Map</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="" style="width: 100;">
                                                                        <a target="_blank" href='${rowData.clicked === 'true'
            ? `${rowData.gps_link_to}`
            : `${rowData.gps_link_to}`
        }' style="text-decoration: underline !important;">
                                                                                  View Map
                                                                              </a>
                                                                        </td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                           
                                                        </tr>
                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>

                                                       <tr>
    <td colspan="4">
        <table style="border-collapse: collapse; width: 100%;">
            <tbody>
                <tr>
                    <td style="width: 50px; max-width: 130px; font-weight: bold;">Wheel Chair</td>
                    <td class="bordered_cell" style="width: 10%; text-align: center;">
                        ${pickdrop_wheelchair === 'Yes' ? '✅' : '&emsp;'}
                    </td>
                    <td style="width: 50px; max-width: 130px; font-weight: bold;">Attendant</td>
                    <td class="bordered_cell" style="width: 10%; text-align: center;">
                        ${pickdrop_attendant === 'Yes' ? '✅' : '&emsp;'}
                    </td>
                    <td style="width: 50px; max-width: 130px; font-weight: bold;">Ambulance</td>
                    <td class="bordered_cell" style="width: 10%; text-align: center;">
                        ${pickdrop_ambulance === 'Yes' ? '✅' : '&emsp;'}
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
                                                <td align="left" valign="top" style="font-size:14px;line-height:24px;color:#414347;padding-top:10px">
                                                    <table class="patient_details_table" style="width: 100%; border-collapse: collapse;">
                                                        <tbody><tr>
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:24px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">Driver DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Driver's Name</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${driver_name ? driver_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px; color: red !important;">Driver Mob.
                                                            </th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 240px;">
                                                                    <tbody><tr>
                                                                        <td width="100%" class="bordered_cell">${driver_mobile ? driver_mobile : '&emsp;'}</td>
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
                                                                <strong class="imw_text_1" style="font-weight:800;">HOSPITAL DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Hospital Name</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${pickdrop_hospital ? pickdrop_hospital : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;" class="imw_text_1">Patient Hospital ID
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(Hospital)</p>
                                                            </th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 240px;">
                                                                    <tbody><tr>
                                                                        <td width="100%" class="bordered_cell">${patient_hospital_id ? patient_hospital_id : '&emsp;'}</td>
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
                                                                <strong class="imw_text_1" style="font-weight:800;">PATIENT AND ATTENDANT DETAILS</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Patient Name</th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${patient_name ? patient_name : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;">Patient Mob.
                                                            </th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 240px;">
                                                                    <tbody><tr>
                                                                        <td width="100%" class="bordered_cell">${patient_mobile ? patient_mobile : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <th style="width:130px; max-width: 130px;">Patient Reg. No
                                                                <p style="font-size: 10px; color: #858585;margin: -4px 0 0 0;">(IMW)</p>
                                                            </th>
                                                            <td style="width:250px; max-width: 250px;">
                                                                <table style="border-collapse: collapse; width: 100%;">
                                                                    <tbody><tr>
                                                                        <td class="bordered_cell" style="width: 100%;">${patient_id ? patient_id : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                            <th style="width:170px; max-width: 170px; padding-left:20px;color: red;">Asst.(Contact Person)
                                                                <p style="font-size: 10px;margin: -4px 0 0 0;">(IMW)</p>
                                                            </th>
                                                            <td>
                                                                <table style="border-collapse: collapse; width: 240px;">
                                                                    <tbody><tr>
                                                                        <td width="100%" class="bordered_cell">${assistant_mobile ? assistant_mobile : '&emsp;'}</td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colspan="4"><hr style="border-top:1px solid #a2a2a2; margin: 20px 0 10px 0px;"></td>
                                                        </tr>
                                                        ${attendantsHtml}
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
                                                            <th align="left" valign="top" colspan="4" style="font-size:16px;line-height:15px;color:#414347;padding-bottom:10px;">
                                                                <strong class="imw_text_1" style="font-weight:800;">ADDITIONAL INFORMATION</strong>
                                                            </th>
                                                        </tr>
                                                        <tr>
                                                            <td style="width:auto; max-width: auto;">
                                                                <table style="width: 100%;">
                                                                    <tbody><tr>
                                                                       <td align="left" valign="top" style="font-size:16px;line-height:20px;color:#414347;">
                                                                            <p>
                                                                              ${additionalInformation}
                                                                            </p>
                                                                        </td>
                                                                    </tr>
                                                                </tbody></table>
                                                            </td>
                                                        </tr>
                                                    </tbody></table>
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
${ticketUploadHTML} <!-- ticket pages -->              
${attachmentsUploadReplyHTML} <!-- Append the attachment HTML here -->
</body>
</html>
    `);
};
export default GeneratePDF;
