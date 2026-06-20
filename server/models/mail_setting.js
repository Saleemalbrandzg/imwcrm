const mongoose = require("mongoose");
const { Schema } = mongoose;

const mailSettingSchema = new Schema({
    mailsetting_hostname: {
        type: String,
        required: true
    },
    mailsetting_connection: {
        type: String,
        required: true
    },
    mailsetting_username: {
        type: String,
        required: true
    },mailsetting_port: {
        type: String,
        required: true
    },mailsetting_password: {
        type: String,
        required: true
    },mailsetting_sender: {
        type: String,
        required: true
    },
    mailsetting_date: {
        type: Date,
        default: Date.now(),
    },
})

const Mail_Setting = mongoose.model('Mail_Setting', mailSettingSchema);

module.exports = Mail_Setting;
