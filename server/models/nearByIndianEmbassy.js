const mongoose = require("mongoose");
const { Schema } = mongoose;

const nearByIndianEmbassySchema = new Schema({
    id: {
        type: String,
        default: "",
    },
    country: {
        type: String,
        default: "",
    },
    embassy: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('NearByIndianEmbassy', nearByIndianEmbassySchema);