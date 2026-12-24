const mongoose = require("mongoose");

const treatSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: [2, "Name is too short"], maxlength: [40, "Name is too long"] },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: [150, "Description must be 150 characters or less"] },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    emoji: { type: String, trim: true, default: "🍰" },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Treat", treatSchema);

