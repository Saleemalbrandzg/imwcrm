const mongoose = require("mongoose");
const { Schema } = mongoose;

const PDFDriveSchema = new Schema({
    pdfdrive_id: {
        type: String,
        default: ''
    },
    key_file: {
        type: Object,
        default: {}
    },
    folder_id: {
        type: String,
        default: ''
    }
})

const SavePDFDrive = mongoose.model('SavePDFDrive', PDFDriveSchema);

module.exports = SavePDFDrive;
