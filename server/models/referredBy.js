const mongoose = require("mongoose");
const { Schema } = mongoose;

const referredBySchema = new Schema({
    referred_id: {
        type: String,
        default: ''
    },
    referred_name: {
        type: String,
        default: ''
    },
    referred_contact: {
        type: String,
        default: ''
    }
})

const ReferredBy = mongoose.model('ReferredBy', referredBySchema);

module.exports = ReferredBy;
