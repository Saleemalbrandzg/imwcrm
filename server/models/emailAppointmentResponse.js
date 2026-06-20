const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailApptmtSchema = new Schema({
    email_id: {
        type: String,
        default: ''
    },
    emailID: {
        type: String,
        default: ''
    },
    hospital_name: {
        type: String,
        default: ''
    },
    email_response: {
        type: Array,
        default: []
    }
})

const EmailAppointmentResponse = mongoose.model('EmailAppointmentResponse', emailApptmtSchema);

module.exports = EmailAppointmentResponse;
