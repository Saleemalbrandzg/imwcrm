const mongoose = require("mongoose");
const { Schema } = mongoose;

const mailIncomingSettingSchema = new Schema({
    mailsetting1_hostname: {
        type: String,
        required: true
    },
    mailsetting1_connection: {
        type: String,
        required: true
    },
    mailsetting1_username: {
        type: String,
        required: true
    }, mailsetting1_port: {
        type: String,
        required: true
    }, mailsetting1_password: {
        type: String,
        required: true
    }, mailsetting1_sender: {
        type: String,
        required: true
    },
    mailsetting1_date: {
        type: Date,
        default: Date.now(),
    },
})

const Mail_Icoming_Setting = mongoose.model('Mail_Icoming_Setting', mailIncomingSettingSchema);

module.exports = Mail_Icoming_Setting;
