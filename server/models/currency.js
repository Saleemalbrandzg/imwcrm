const mongoose = require("mongoose");
const { Schema } = mongoose;

const currencySchema = new Schema({
    currency_id: {
        type: String,
        default: "",
    },
    currency_name: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('Currency', currencySchema);