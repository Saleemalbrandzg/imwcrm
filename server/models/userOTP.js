const mongoose = require("mongoose");
const { Schema } = mongoose;

const userotpSchema = new Schema({
    user_email: {
        type: String,
        default: ''
    },
    user_mobile: {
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

module.exports = mongoose.model('userotps', userotpSchema);
