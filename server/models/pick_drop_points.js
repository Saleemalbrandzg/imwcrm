// models/Country.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const pickDropPointsSchema = new Schema({
    pickdrop_id: {
        type: String,
        default: ""
    },
    points: {
        type: String,
        default: ""
    },
    gps_location: {
        type: String,
        default: ""
    },
    address: {
        type: String,
        default: ""
    },
})

const Pick_Drop_Points = mongoose.model('Pick_Drop_Points', pickDropPointsSchema);

module.exports = Pick_Drop_Points;
