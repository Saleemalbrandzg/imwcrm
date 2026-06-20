// models/City.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const citySchema = new Schema({
    city_id: {
        type: String,
        required: true
    },
    city_name: {
        type: String,
        required: true
    },
    state_name: {
        type: String,
        ref: "State",
        required: true
    },
    country_name: {
        type: String,
        ref: "Country",
        required: true
    }
});

const City = mongoose.model('City', citySchema);

module.exports = City;
