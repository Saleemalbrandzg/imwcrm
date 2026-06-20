const mongoose = require("mongoose");
const { Schema } = mongoose;

const ageSchema = new Schema({
    age_id: {
        type: String,
        default: ''
    },
    year: {
        type: String,
        default: ''
    },
    month: {
        type: String,
        default: ''
    },
})

const Age = mongoose.model('Age', ageSchema);

module.exports = Age;
