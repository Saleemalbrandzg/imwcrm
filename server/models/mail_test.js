const mongoose = require("mongoose");
const { Schema } = mongoose;

const mailTestSchema = new Schema({
    mailtemplate_email: {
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
})

const Mail_Test = mongoose.model('Mail_Test', mailTestSchema);

module.exports = Mail_Test;
