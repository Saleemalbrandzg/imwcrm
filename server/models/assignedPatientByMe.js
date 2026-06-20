const mongoose = require('mongoose');
const { Schema } = mongoose;

const assignedByMeSchema = new Schema({
    patient_id: {
        type: String,
        default: ''
    },
    unique_id: {
        type: String,
        default: ''
    },
    assigned_person_email: {
        type: String,
        default: ''
    },
    patient_name: {
        type: String,
        default: ''
    },
    patient_department: {
        type: String,
        default: ''
    },
    patient_gender: {
        type: String,
        default: ''
    },
    patient_age: {
        type: String,
        default: ''
    },
    contact_person_name: {
        type: String,
        default: ''
    },
    contact_person_mobile: {
        type: String,
        default: ''
    },
    patient_country: {
        type: String,
        default: ''
    },
    patient_mobile: {
        type: String,
        default: ''
    },
    patient_email: {
        type: String,
        default: ''
    },
    assign_to: {
        type: String,
        default: ''
    },
    patient_dob: {
        type: String,
        default: ''
    },
    patient_status: {
        type: String,
        default: ''
    },
    patient_address: {
        type: String,
        default: ''
    },
    patient_passport_number: {
        type: String,
        default: ''
    },
    patient_passport_photo: {
        type: Array, // Array of Strings
        default: []
    },
    patient_visa_number: {
        type: String,
        default: ''
    },
    patient_visa_photo: {
        type: Array, // Array of Strings
        default: []
    },
    patient_upload_photo: {
        type: Array, // Array of Strings
        default: []
    },
    assistant_comment: {
        type: Array, // Array of Strings
        default: []
    },
    assigned_history: {
        type: Array, // Array of Strings
        default: []
    },
    patient_weight: {
        type: String,
        default: ''
    },
    patient_height: {
        type: String,
        default: ''
    },
    patient_month: {
        type: String,
        default: ''
    },
    relation: {
        type: String,
        default: 'Self'
    },
    fromDate: {
        type: String,
        default: ''
    },
}, { timestamps: true });

const You_Assigned = mongoose.model('You_Assigned', assignedByMeSchema);

module.exports = You_Assigned;
