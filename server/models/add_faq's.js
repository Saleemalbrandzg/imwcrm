const mongoose = require("mongoose");
const { Schema } = mongoose;

const addFaqSchema = new Schema({
    addfaq_id: {
        type: String,
        default: ''
    },
    addfaq_question: {
        type: String,
        default: ''
    },
    addfaq_categories: {
        type: String,
        default: ''
    },
    addfaq_sub_catefgories: {
        type: String,
        default: ''
    },
    addfaq_answer: {
        type: String,
        default: ''
    },
    date_created: {
        type: String,
        default: ''
    },
    date_modified: {
        type: String,
        default: ''
    },
})

const Add_Faq = mongoose.model('Add_Faq', addFaqSchema);

module.exports = Add_Faq;
