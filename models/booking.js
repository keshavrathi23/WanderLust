const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    listing: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing"
    },
    persons: Number,
    totalPrice: Number,
    createdAt: {
        type: Date,
        default: Date.now
    },
});

module.exports = mongoose.model("Booking", bookingSchema);