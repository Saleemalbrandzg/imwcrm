const mongoose = require("mongoose");
const { Schema } = mongoose;

const smsSettingSchema = new Schema({
    smssetting_id: {
        type: String,
        required: true
    },
    smssetting_SMPPversion: {
        type: String,
        required: true
    },
    smssetting_ServerHostName: {
        type: String,
        required: true
    },
    smssetting_APIKey: {
        type: String,
        required: true
    }, smssetting_sender: {
        type: String,
        required: true
    },
    smssetting_date: {
        type: Date,
        default: Date.now(),
    },
})

const SMS_Setting = mongoose.model('SMS_Setting', smsSettingSchema);

module.exports = SMS_Setting;
