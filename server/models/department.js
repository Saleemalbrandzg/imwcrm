const mongoose = require("mongoose");
const { Schema } = mongoose;

const departmentSchema = new Schema({
    department_id: {
        type: String,
        required: true
    },
    department_name: {
        type: String,
        required: true
    },
})

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
