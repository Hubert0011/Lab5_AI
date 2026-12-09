const mongoose = require("mongoose")
const courseSchema = new mongoose.Schema(
 {
 name: { type: String, required: true, trim: true },
 ects: { type: Number, required: true, min: 1, max: 30 }
 },
 { timestamps: true }
)
module.exports = mongoose.model("Course", courseSchema)