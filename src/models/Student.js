const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    albumNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      validate: {
        validator: function (v) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: (props) => `${props.value} nie jest poprawnym adresem e-mail!`
      }
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    fieldOfStudy: {
      type: String,
      required: true,
      trim: true
    },
    year: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// 5.3 pkt D
studentSchema.index({ city: 1 });
studentSchema.index({ city: 1, fullName: 1, _id: 1 });

module.exports = mongoose.model("Student", studentSchema);