const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
  {
    cartItems: [
      {
        product: {
          type: mongoose.Schema.ObjectId,
          ref: "Product",
          required: [true, "Product is required in cart item"],
        },
        quantity: {
          type: Number,
          default: 1,
          min: [1, "Quantity cannot be less than 1"],
        },
        color: {
          type: String,
          trim: true,
        },
        price: {
          type: Number,
          required: [true, "Product price is required"],
          min: [0, "Price cannot be negative"],
        },
      },
    ],
    totalCartPrice: {
      type: Number,
      default: 0,
      min: [0, "Total cart price cannot be negative"],
    },
    totalPriceAfterDiscount: {
      type: Number,
      min: [0, "Total price after discount cannot be negative"],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Cart must belong to a user"],
      unique: true, // كل مستخدم ليه سلة واحدة فقط
      index: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Cart", cartSchema);
