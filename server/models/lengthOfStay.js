const mongoose = require("mongoose");
const { Schema } = mongoose;

const lengthOfStaySchema = new Schema({
    id: {
        type: String,
        default: "",
    },
    lengthOfStay: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('LengthOfStay', lengthOfStaySchema);