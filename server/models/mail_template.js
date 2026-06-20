const mongoose = require("mongoose");
const { Schema } = mongoose;

const mailTemplateSchema = new Schema({
    mailtemplate_id: {
        type: String,
        required: true
    },
    mailtemplate_subject: {
        type: String,
        required: true
    },
    mailtemplate_paragraph: {
        type: String,
        required: true
    },
    mailtemplate_date: {
        type: Date,
        default: Date.now(),
    },
    date_modified: {
        type: String,
        required: true
    },
})

const Mail_Template = mongoose.model('Mail_Template', mailTemplateSchema);

module.exports = Mail_Template;
