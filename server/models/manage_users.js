const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema({
    user_id: {
        type: String,
        default: "",
    },
    user_name: {
        type: String,
        default: "",
    },
    user_email: {
        type: String,
        default: "",
    },
    user_mobile: {
        type: String,
        default: "",
    },
    user_jobtitle: {
        type: String,
        default: "",
    },
    user_company: {
        type: String,
        default: "",
    },
    user_address: {
        type: String,
        default: "",
    },
    user_photo: {
        type: String,
        default: "",
    },
    user_role: {
        type: String,
        default: "",
    },
    attendant: {
        type: String,
        default: "",
    },
    user_account: {
        type: String,
        default: "",
    },
    user_access: {
        type: String,
        default: "",
    },
    user_password: {
        type: String,
        default: "",
    },
    emailToken: {
        type: String,
        default: "",
    },
    isVerified: {
        type: Boolean,
        default: "false",
    },
    user_date: {
        type: Date,
        default: Date.now(),
    },
    login_sessions: {
        type: Array,
        default: []
    }
});

module.exports = mongoose.model('userData', userSchema);
