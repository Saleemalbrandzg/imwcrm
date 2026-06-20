const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailSchema = new Schema({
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

const EmailReportResponse = mongoose.model('EmailReportResponse', emailSchema);

module.exports = EmailReportResponse;
