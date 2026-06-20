const mongoose = require("mongoose");
const { Schema } = mongoose;

const reCaptchaBySchema = new Schema({
    reCaptcha_id: {
        type: String,
        default: ''
    },
    site_key: {
        type: String,
        default: ''
    },
    secret_key: {
        type: String,
        default: ''
    }
})

const ReCaptcha = mongoose.model('ReCaptcha', reCaptchaBySchema);

module.exports = ReCaptcha;
