const mongoose = require("mongoose");
const { Schema } = mongoose;

const jobSchema = new Schema({
    job_id: {
        type: String,
        required: true
    },
    job_name: {
        type: String,
        required: true
    },
})

const Job_Title = mongoose.model('Job_Title', jobSchema);

module.exports = Job_Title;
