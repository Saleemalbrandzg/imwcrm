const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailReplySchema = new Schema({
    id: {
        type: String,
        default: ''
    },
    email_unique_id: {
        type: String,
        default: ''
    },
    email_id: {
        type: String,
        default: ''
    },
    email_id_reply: {
        type: String,
        default: ''
    },
    hospital_name: {
        type: String,
        default: ''
    },
    patient_health_comment: {
        type: String,
        default: ''
    },
    patient_upload_photo: {
        type: Array,
        default: []
    },
    reply_date: {
        type: Date,
        default: Date.now // Default to the current date and time
    }
})

const Email_Reply = mongoose.model('Email_Reply', emailReplySchema);

module.exports = Email_Reply;
