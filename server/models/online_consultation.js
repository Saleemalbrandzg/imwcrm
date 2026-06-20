const mongoose = require("mongoose");
const { Schema } = mongoose;

const consulattionSchema = new Schema({
    id: {
        type: String,
        default: ""
    },
    patient_hospital_id: {
        type: String,
        default: ""
    },
    doctor_name1: {
        type: String,
        default: ""
    },
    consultation_hospital: {
        type: String,
        default: ""
    },
    consultation_date: {
        type: String,
        default: ""
    },
    consultation_status: {
        type: String,
        default: ""
    },
    consultation_paragraph: {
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
    patient_status: {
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
    assistant_comment: {
        type: Array, // Array of Strings
        default: []
    },
    assign_to: {
        type: String,
        default: ''
    },
    request_date: {
        type: Date,
        default: Date.now // ✅ Corrected default value
    }
});

const Consultation = mongoose.model('Consultation', consulattionSchema);

module.exports = Consultation;
