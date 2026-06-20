// models/Country.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const countrySchema = new Schema({
    country_id: {
        type: String,
        required: true
    },
    country_name: {
        type: String,
        required: true
    },
    country_code: {
        type: String,
        required: true
    }
})

const Country = mongoose.model('Country', countrySchema);

module.exports = Country;
