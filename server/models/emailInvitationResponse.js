const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailInvitationSchema = new Schema({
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

const EmailInvitationResponse = mongoose.model('EmailInvitationResponse', emailInvitationSchema);

module.exports = EmailInvitationResponse;
