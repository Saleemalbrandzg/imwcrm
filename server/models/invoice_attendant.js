const mongoose = require("mongoose");
const { Schema } = mongoose;

const invoiceAttendantSchema = new Schema({
  unique_invoice_no: {
    type: String,
    default: ''
  },
  patient_id: {
    type: String,
    default: ''
  },
  unique_id: {
    type: String,
    default: ''
  },
  patient_name: {
    type: String,
    default: ''
  },
  patient_department: {
    type: String,
    default: ''
  },
  patient_gender: {
    type: String,
    default: ''
  },
  patient_age: {
    type: String,
    default: ''
  },
  contact_person_name: {
    type: String,
    default: ''
  },
  contact_person_mobile: {
    type: String,
    default: ''
  },
  patient_country: {
    type: String,
    default: ''
  },
  patient_mobile: {
    type: String,
    default: ''
  },
  patient_email: {
    type: String,
    default: ''
  },
  assign_to: {
    type: String,
    default: ''
  },
  patient_dob: {
    type: String,
    default: ''
  },
  patient_status: {
    type: String,
    default: ''
  },
  patient_address: {
    type: String,
    default: ''
  },
  patient_passport_number: {
    type: String,
    default: ''
  },
  patient_passport_photo: {
    type: Array, // Array of Strings
    default: []
  },
  patient_visa_number: {
    type: String,
    default: ''
  },
  patient_visa_photo: {
    type: Array, // Array of Strings
    default: []
  },
  patient_upload_photo: {
    type: Array, // Array of Strings
    default: []
  },
  assistant_comment: {
    type: Array, // Array of Strings
    default: []
  },
  assigned_history: {
    type: Array, // Array of Strings
    default: []
  },
  patient_weight: {
    type: String,
    default: ''
  },
  patient_height: {
    type: String,
    default: ''
  },
  patient_month: {
    type: String,
    default: ''
  },
  relation: {
    type: String,
    default: 'Self'
  },
  referredBy: {
    type: String,
    default: 'IMW'
  },
  fromDate: {
    type: String,
    default: ''
  },
  location: {
    type: Array,
    default: []
  },
  start_date: {
    type: String,
    default: ""
  },
  end_date: {
    type: String,
    default: ""
  },
  invoice_amount: {
    type: String,
    default: ""
  },
  attendant_invoice_status: {
    type: String,
    default: ""
  },
  service_state: {
    type: String,
    default: ""
  },
  mode_of_payment: {
    type: String,
    default: ""
  },
  currency: {
    type: String,
    default: ""
  },
  fee: {
    type: String,
    default: ""
  },
  discount: {
    type: String,
    default: ""
  },
  total: {
    type: String,
    default: ""
  },
  GST_amount: {
    type: String,
    default: ""
  },
  note: {
    type: String,
    default: ""
  },
  attendant: {
    type: String,
    default: ""
  },
  request_date: {
    type: Date,
    default: Date.now // ✅ Corrected default value
}
});

const InvoiceAttendant = mongoose.model('InvoiceAttendant', invoiceAttendantSchema);

module.exports = InvoiceAttendant;
