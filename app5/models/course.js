const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
    title: String,
    instructorId: mongoose.Schema.Types.ObjectId,
    price: Number,
    category: String
});

module.exports = mongoose.model("Course", courseSchema);