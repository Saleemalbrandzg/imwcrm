const mongoose = require("mongoose");
const { Schema } = mongoose;

const paymentModeSchema = new Schema({
    paymentmode_id: {
        type: String,
        default: "",
    },
    paymentmode_name: {
        type: String,
        default: "",
    },
})
module.exports = mongoose.model('PaymentMode', paymentModeSchema);