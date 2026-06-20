const mongoose = require("mongoose");
const { Schema } = mongoose;

const hospitalsSchema = new Schema({
    hospital_id: {
        type: String,
        default: "" // Default value if not provided
    },
    hospital_name: {
        type: String,
        default: "" // Default value if not provided
    },
    hospital_address: {
        type: String,
        default: "" // Default value if not provided
    },
    hospital_email: {
        type: Array, // Changed to Array of Objects
        default: [] // Default empty array if not provided
    },
    hospital_mobile: {
        type: Array, // Changed to Array of Objects
        default: [] // Default empty array if not provided
    },
    hospital_website: {
        type: String,
        default: "" // Default value if not provided
    },
    hospital_logo: {
        type: String,
        default: "" // Default value if not provided
    },
    hospital_contact: {
        type: String,
        default: "" // Default value if not provided
    }
});

const Hospital = mongoose.model('Hospital', hospitalsSchema);

module.exports = Hospital;
