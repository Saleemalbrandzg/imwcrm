const mongoose = require("mongoose");
const { Schema } = mongoose;

const passwordotpSchema = new Schema({
    user_mobile: {
        type: String,
        default: ''
    },
    user_email: {
        type: String,
        default: ''
    },
    user_otp: {
        type: String,
        default: ''
    },
    user_date: {
        type: Date,
        default: Date.now(),
    },
})

module.exports = mongoose.model('PasswordOTPverification', passwordotpSchema);
