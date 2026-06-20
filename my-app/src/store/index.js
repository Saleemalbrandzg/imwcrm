import { configureStore } from "@reduxjs/toolkit";
import importSlice from "./importSlice";
import userSlice from "./userSlice";
import particularFileDataSlice from "./particularFileDataSlice";
import loginDataSlice from "./loginSlice";
import addUserSlice from "./addUserSlice";
import countryDataSlice from "./countrySlice";
import departSlice from "./departmentSlice";
import reltonSlice from "./relationSlice";
import rolesSlice from "./roleSlice"
import genderSlice from "./genderSlice";
import ageSlice from "./ageSlice";
import faqSlice from "./faq-menuSlice";
import categoriesSlice from "./faq-categories";
import statusSlice from "./statusSlice";
import accessSlice from "./access_statusSlice";
import accountSlice from "./account_statusSlice";
import jobSlice from "./job_titleSlice";
import pickSlice from "./pick_drop_points";
import hospitalSlice from "./hospitalSlice";
import mailTemplateSlice from "./mail_template";
import doctypeDataSlice from "./doctypeSlice";
import smsSlice from "./sms_template";
import patientListSlice from "./patientListSlice";
import patientAllListSlice from "./patientAllListSlice";
import assignedSlice from "./assignedPatientsSlice";
import respSlice from "./hospitalResponseSlice";
import appointmentSlice from "./appointmentSlice";
import invitationSlice from "./invitationSlice";
import pickDropSlice from "./pickDropSlice";
import doctorSlice from "./doctor_profile";
import consultationSlice from "./onlineConsultationSlice";
import addFaqSlice from "./addFaqSlice";
import notificationSlice from "./notificationsSlice";
import comapnySlice from "./companySlice";
import referredBySlice from "./referredBySlice";
import reCaptchaSlice from "./reCaptcha";
import savePDFDriveSlice from "./savePDFDriveSlice";
import invoiceStatusSlice from "./invoice_statusSlice";
import currencySlice from "./currencySlice";
import paymentModeSlice from "./paymentModeSlice";
import addressBankSlice from "./invoice_address_bank";
import attendantSlice from "./invoice_attendantSlice";
import invoiceYearRangeSlice from "./invoiceYearRangeSlice";
import releaseSlice from "./releaseSlice";
import embassySlice from "./nearByIndianEmbassySlice";
import lengthOfStaySlice from "./lengthOfStaySlice";

const imwstore = configureStore({
    reducer: {
        items: importSlice.reducer,
        users: userSlice.reducer,
        particularFile: particularFileDataSlice.reducer,
        loginData: loginDataSlice.reducer,
        addUser: addUserSlice.reducer,
        country: countryDataSlice.reducer,
        department: departSlice.reducer,
        relation: reltonSlice.reducer,
        role: rolesSlice.reducer,
        gender: genderSlice.reducer,
        age: ageSlice.reducer,
        faq: faqSlice.reducer,
        category: categoriesSlice.reducer,
        status: statusSlice.reducer,
        access_status: accessSlice.reducer,
        account_status: accountSlice.reducer,
        job_title: jobSlice.reducer,
        pick_drop_points: pickSlice.reducer,
        hospital: hospitalSlice.reducer,
        email: mailTemplateSlice.reducer,
        doctype: doctypeDataSlice.reducer,
        sms: smsSlice.reducer,
        patient_list: patientListSlice.reducer,
        patient_alllist: patientAllListSlice.reducer,
        assigned: assignedSlice.reducer,
        hospital_response: respSlice.reducer,
        appointment: appointmentSlice.reducer,
        invitation: invitationSlice.reducer,
        pickdrop: pickDropSlice.reducer,
        doctor_profile: doctorSlice.reducer,
        online_consultation: consultationSlice.reducer,
        add_faq: addFaqSlice.reducer,
        notifications: notificationSlice.reducer,
        company: comapnySlice.reducer,
        referredBy: referredBySlice.reducer,
        reCaptcha: reCaptchaSlice.reducer,
        savePDFDrive: savePDFDriveSlice.reducer,
        invoice_status: invoiceStatusSlice.reducer,
        currency: currencySlice.reducer,
        payment_mode: paymentModeSlice.reducer,
        invoice_address_bank: addressBankSlice.reducer,
        invoice_attendant: attendantSlice.reducer,
        invoice_year_range: invoiceYearRangeSlice.reducer,
        release: releaseSlice.reducer,
        NearByIndianEmbassy: embassySlice.reducer,
        lengthOfStay: lengthOfStaySlice.reducer,
    }
})

export default imwstore;
