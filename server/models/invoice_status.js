const mongoose = require("mongoose");
const { Schema } = mongoose;

const invoiceSchema = new Schema({
    invoice_id: {
        type: String,
        default: "",
    },
    invoice_status: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('InvoiceStatus', invoiceSchema);