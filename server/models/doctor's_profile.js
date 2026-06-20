const mongoose = require("mongoose");
const { Schema } = mongoose;

const doctorsSchema = new Schema({
    doctor_id: {
        type: String,
        default: ""
    },
    doctor_name: {
        type: String,
        default: ""
    },
    doctor_hospital: {
        type: String,
        default: ""
    },
    doctor_pic: {
        type: String,
        default: ""
    },
    doctor_speciality: {
        type: String,
        default: ""
    },
    doctor_about: {
        type: String,
        default: ""
    },
    department: {
        type: Array,
        default: []
    },
    doctor_mobile: {
        type: String,
        default: ""
    },
    doctor_email: {
        type: String,
        default: ""
    },
    doctor_experience: {
        type: String,
        default: ""
    },
    doctor_qualification: {
        type: String,
        default: ""
    },
    creationDate: {
        type: Date,
        default: Date.now // ✅ Corrected default value
    }
})

const Doctor_Profile = mongoose.model('Doctor_Profile', doctorsSchema);

module.exports = Doctor_Profile;
