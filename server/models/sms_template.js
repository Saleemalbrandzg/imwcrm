const mongoose = require("mongoose");
const { Schema } = mongoose;

const smsTemplateSchema = new Schema({
    smstemplate_id: {
        type: String,
        required: true
    },
    smstemplate_subject: {
        type: String,
        required: true
    },
    smstemplate_paragraph: {
        type: String,
        required: true
    },
    smstemplate_date: {
        type: Date,
        default: Date.now(),
    },
    date_modified: {
        type: String,
        required: true
    },
})

const SMS_Template = mongoose.model('SMS_Template', smsTemplateSchema);

module.exports = SMS_Template;
