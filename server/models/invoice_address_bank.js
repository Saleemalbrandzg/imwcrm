const mongoose = require("mongoose");
const { Schema } = mongoose;

const invoiceAddBankSchema = new Schema({
    invoice_address_bank_id: {
        type: String,
        default: "",
    },
    tax_reg_adrress: {
        type: String,
        default: "",
    },
    invoice_reg_adrress: {
        type: String,
        default: "",
    },
    corporate_adrress: {
        type: String,
        default: "",
    },
    bank_detail: {
        type: String,
        default: "",
    },
    service_invoice: {
        type: String,
        default: "",
    },
    SAC_HSN_Code: {
        type: String,
        default: "",
    },
    complaint_detail: {
        type: String,
        default: "",
    },
    CGST: {
        type: String,
        default: "",
    },
    SGST: {
        type: String,
        default: "",
    },
    IGST: {
        type: String,
        default: "",
    },
    service_state: {
        type: String,
        default: "",
    },
    state_code: {
        type: String,
        default: "",
    },
    GST_No: {
        type: String,
        default: "",
    },
})
module.exports = mongoose.model('InvoiceAddressBank', invoiceAddBankSchema);