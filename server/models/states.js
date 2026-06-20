// models/State.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const stateSchema = new Schema({
    state_id: {
        type: String,
        required: true
    },
    state_name: {
        type: String,
        required: true
    },
    country_name: {
        type: String,
        ref: 'Country',
        required: true,
    },
});

const State = mongoose.model('State', stateSchema);

module.exports = State;