const mongoose = require("mongoose");

const boxItemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    treat: { type: mongoose.Schema.Types.ObjectId, ref: "Treat", required: true },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      max: [20, "Quantity can be at most 20"],
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
  },
  { timestamps: true }
);

boxItemSchema.index({ owner: 1, treat: 1 }, { unique: true });

module.exports = mongoose.model("BoxItem", boxItemSchema);