const mongoose = require("mongoose");
const { Schema } = mongoose;

const accessSchema = new Schema({
    access_id: {
        type: String,
        required: true
    },
    access_name: {
        type: String,
        required: true
    }
})

const Access_Status = mongoose.model('Access_Status', accessSchema);

module.exports = Access_Status;
