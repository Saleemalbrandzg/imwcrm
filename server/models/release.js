const mongoose = require("mongoose");
const { Schema } = mongoose;

const releaseSchema = new Schema({
    release_id: {
        type: String,
        default: "",
    },
    dateOfRelease: {
        type: String,
        default: "",
    },
    version: {
        type: String,
        default: "",
    },
})

module.exports = mongoose.model('Release', releaseSchema);