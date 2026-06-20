const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailOnlineConsultationSchema = new Schema({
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

const EmailOnlineConsultationResponse = mongoose.model('EmailOnlineConsultationResponse', emailOnlineConsultationSchema);

module.exports = EmailOnlineConsultationResponse;
