// models/State.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const categoriesSchema = new Schema({
    category_id: {
        type: String,
        required: true
    },
    categories: {
        type: Array,
        required: true
    },
    faq_name: {
        type: String,
        required: true,
    },
    faq_id: {
        type: String,
        required: true,
    },
});

const FAQ_Category = mongoose.model('FAQ_Category', categoriesSchema);

module.exports = FAQ_Category;