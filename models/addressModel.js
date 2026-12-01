const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Address must belong to a user"],
    },
    alias: {
      type: String,
      required: [true, "Address alias is required (e.g. Home, Work)"],
    },
    details: {
      type: String,
      required: [true, "Address details are required"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
    },
    city: {
      type: String,
      required: [true, "City is required"],
    },
    postalCode: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Address", addressSchema);
