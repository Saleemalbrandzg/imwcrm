const mongoose = require("mongoose");
const { Schema } = mongoose;

const invoiceYearRangeSchema = new Schema({
    invoice_year_id: {
        type: String,
        default: "",
    },
    invoice_year_range: {
        type: String,
        default: "",
    },
    invoice_end_year_range: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('InvoiceYearRange', invoiceYearRangeSchema);