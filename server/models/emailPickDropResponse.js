const mongoose = require("mongoose");
const { Schema } = mongoose;

const emailPickSchema = new Schema({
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

const EmailPickDropResponse = mongoose.model('EmailPickDropResponse', emailPickSchema);

module.exports = EmailPickDropResponse;
