 const mongoose = require("mongoose");
const { Schema } = mongoose;

const invitationSchema = new Schema({
    id: {
        type: String,
        default: ""
    },
    patient_hospital_id: {
        type: String,
        default: ""
    },
    invetition_date: {
        type: String,
        default: ""
    },
    invetition_hospital: {
        type: String,
        default: ""
    },
    invetition_attendant: {
        type: Array,
        default: []
    },
    invetition_paragraph: {
        type: String,
        default: ""
    },
    doctor_name: {
        type: String,
        default: ""
    },
    invitationFor: {
        type: String,
        default: ""
    },
    unique_id: {
        type: String,
        default: ""
    },
    patient_id: {
        type: String,
        default: ""
    },
    patient_name: {
        type: String,
        default: ""
    },
    patient_department: {
        type: String,
        default: ""
    },
    patient_gender: {
        type: String,
        default: ""
    },
    patient_age: {
        type: String,
        default: ""
    },
    patient_country: {
        type: String,
        default: ""
    },
    patient_mobile: {
        type: String,
        default: ""
    },
    patient_email: {
        type: String,
        default: ""
    },
    contact_person_name: {
        type: String,
        default: ""
    },
    contact_person_mobile: {
        type: String,
        default: ""
    },
    patient_dob: {
        type: String,
        default: ""
    },
    patient_weight: {
        type: String,
        default: ""
    },
    patient_height: {
        type: String,
        default: ""
    },
    patient_month: {
        type: String,
        default: ""
    },
    patient_passport_number: {
        type: String,
        default: ""
    },
    patient_passport_photo: {
        type: Array,
        default: [],
    },
    patient_visa_number: {
        type: String,
        default: ""
    },
    patient_visa_photo: {
        type: Array,
        default: [],
    },
    lengthofstay: {
        type: String,
        default: ""
    },
    embassy: {
        type: String,
        default: ""
    },
    patient_address: {
        type: String,
        default: ""
    },
    assign_to: {
        type: String,
        default: ""
    },
    request_date: {
        type: Date,
        default: Date.now // ✅ Corrected default value
    }
});

const Invitation = mongoose.model('Invitation', invitationSchema);
module.exports = Invitation;
