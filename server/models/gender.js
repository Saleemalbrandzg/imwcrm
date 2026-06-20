const mongoose = require("mongoose");
const { Schema } = mongoose;

const genderSchema = new Schema({
    gender_id: {
        type: String,
        required: true
    },
    gender_name: {
        type: String,
        required: true
    },
})

const Gender = mongoose.model('Gender', genderSchema);

module.exports = Gender;
