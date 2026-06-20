const mongoose = require("mongoose");
const { Schema } = mongoose;

const accountSchema = new Schema({
    account_id: {
        type: String,
        required: true
    },
    account_name: {
        type: String,
        required: true
    }
})

const Account_Status = mongoose.model('Account_Status', accountSchema);

module.exports = Account_Status;
