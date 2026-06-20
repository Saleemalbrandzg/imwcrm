const mongoose = require("mongoose");
const { Schema } = mongoose;

const statusSchema = new Schema({
    status_id: {
        type: String,
        required: true
    },
    status_name: {
        type: String,
        required: true
    },
    hex_code: {
        type: String,
        required: true
    },
})

const Status = mongoose.model('Status', statusSchema);

module.exports = Status;
