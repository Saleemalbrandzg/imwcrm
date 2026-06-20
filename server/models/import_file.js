const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema({
    file_id: {
        type: String,
        default: "",
    },
    file_name: {
        type: String,
        default: "",
    },
    date: {
        type: String,
        default: "",
    },
    userData: {
        type: Array,
        default: [],
    },
})

module.exports = mongoose.model('user', userSchema);