const mongoose = require("mongoose");
const { Schema } = mongoose;

const faqSchema = new Schema({
    faq_id: {
        type: String,
        required: true
    },
    faq_name: {
        type: String,
        required: true
    },
})

const FAQ_Menu = mongoose.model('FAQ_Menu', faqSchema);

module.exports = FAQ_Menu;
