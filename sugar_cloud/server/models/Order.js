const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    treat: { type: mongoose.Schema.Types.ObjectId, ref: "Treat" },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    address: {
      type: String,
      required: [true, "Delivery address is required"],
      trim: true,
      minlength: [5, "Address is too short"],
      maxlength: [200, "Address is too long"],
    },
    note: { type: String, trim: true, maxlength: [200, "Note must be 200 characters or less"], default: "" },
    status: { type: String, enum: ["placed", "delivered"], default: "placed" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

