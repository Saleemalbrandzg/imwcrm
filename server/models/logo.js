const mongoose = require("mongoose");
const { Schema } = mongoose;

const logoSchema = new Schema({
    navlogo : {
        type: String,
        required: true
    },
    titlelogo : {
        type: String,
        required: true
    },
})
const Logo = mongoose.model('Logo', logoSchema);

module.exports = Logo;
