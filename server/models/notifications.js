const mongoose = require("mongoose");
const { Schema } = mongoose;

const notificationSchema = new Schema({
    notification_id: {
        type: String,
        default: ''
    },
    unique_id: {
        type: String,
        default: ''
    },
    patient_department: {
        type: String,
        default: ''
    },
    title: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    generatedBy: {
        type: String,
        default: ''
    },
    assign_to: {
        type: String,
        default: ''
    },
    textColor: {
        type: String,
        default: ''
    },
    date: {
        type: String,
        default: ''
    },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
})

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
