const mongoose = require("mongoose");
const { Schema } = mongoose;

const pickDropSchema = new Schema({
    id: {
        type: String,
        default: ""
    },
    patient_hospital_id: {
        type: String,
        default: ""
    },
    pickdrop_date: {
        type: String,
        default: ""
    },
    pickdrop_hospital: {
        type: String,
        default: ""
    },
    pickdrop_from: {
        type: String,
        default: ""
    },
    pickdrop_to: {
        type: String,
        default: ""
    },
    pickdrop_noOfPatient: {
        type: String,
        default: ""
    },
    pickdrop_paragraph: {
        type: String,
        default: ""
    },
    // upload_ticket: {
    //     type: String,
    //     default: ""
    // },
    upload_ticket: {
        type: Array,
        default: [],
    },
    pickdrop_wheelchair: {
        type: String,
        default: "No"
    },
    pickdrop_ambulance: {
        type: String,
        default: "No"
    },
    pickdrop_attendant: {
        type: String,
        default: "No"
    },
    pickdrop_from_address: {
        type: String,
        default: ""
    },
    pickdrop_to_address: {
        type: String,
        default: ""
    },
    gps_link_from: {
        type: String,
        default: ""
    },
    gps_link_to: {
        type: String,
        default: ""
    },
    driver_name: {
        type: String,
        default: ""
    },
    driver_mobile: {
        type: String,
        default: ""
    },
    attendant: {
        type: Array,
        default: []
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
    assign_to: {
        type: String,
        default: ""
    },
    request_date: {
        type: Date,
        default: Date.now // ✅ Corrected default value
    }
});

const PickDrop = mongoose.model('PickDrop', pickDropSchema);
module.exports = PickDrop;
