const mongoose = require("mongoose");
const { Schema } = mongoose;

const roleSchema = new Schema({
    role_id: {
        type: String,
        required: true
    },
    role_name: {
        type: String,
        required: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
})

const Role = mongoose.model('Role', roleSchema);

module.exports = Role;
