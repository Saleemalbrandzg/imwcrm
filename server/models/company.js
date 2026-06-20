// models/Country.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const companySchema = new Schema({
    company_id: {
        type: String,
        default: "" // Default value if not provided
    },
    company_name: {
        type: String,
        default: "" // Default value if not provided
    },
    company_address: {
        type: String,
        default: "" // Default value if not provided
    },
    company_email: {
        type: Array, // Changed to Array of Objects
        default: [] // Default empty array if not provided
    },
    company_mobile: {
        type: Array, // Changed to Array of Objects
        default: [] // Default empty array if not provided
    },
    company_whatsapp: {
        type: Array, // Changed to Array of Objects
        default: [] // Default empty array if not provided
    },
    company_website: {
        type: String,
        default: "" // Default value if not provided
    },
    company_contact: {
        type: String,
        default: "" // Default value if not provided
    }
});
const Company = mongoose.model('Company', companySchema);

module.exports =Company;
