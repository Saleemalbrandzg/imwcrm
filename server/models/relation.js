const mongoose = require("mongoose");
const { Schema } = mongoose;

const relationSchema = new Schema({
    relation_id: {
        type: String,
        required: true
    },
    relation_name: {
        type: String,
        required: true
    },
})

const Relation = mongoose.model('Relation', relationSchema);

module.exports = Relation;
