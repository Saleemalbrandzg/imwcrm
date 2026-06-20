const mongoose = require("mongoose");
const { Schema } = mongoose;

const doctypeSchema = new Schema({
    doctype_id: {
        type: String,
        required: true
    },
    doctype_filetype: {
        type: String,
        required: true
    },
    doctype_filesize: {
        type: Array,
        required: true
    },
})

const Doctype = mongoose.model('Doctype', doctypeSchema);

module.exports = Doctype;
