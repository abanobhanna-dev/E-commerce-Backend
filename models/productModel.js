const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "اسم المنتج مطلوب"],
      trim: true,
      minlength: [3, "اسم المنتج قصير جداً"],
      maxlength: [100, "اسم المنتج طويل جداً"],
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "وصف المنتج مطلوب"],
      minlength: [10, "الوصف قصير جداً"],
      maxlength: [2000, "الوصف طويل جداً"],
    },
    stock: {
      type: Number,
      required: [true, "الكمية المتاحة مطلوبة"],
      min: [0, "الكمية لا يمكن أن تكون سالبة"],
      default: 0,
    },
    price: {
      type: Number,
      required: [true, "سعر المنتج مطلوب"],
      min: [0, "السعر لا يمكن أن يكون سالباً"],
      max: [200000, "السعر كبير جداً"],
    },
    priceAfterDiscount: {
      type: Number,
      min: [0, "السعر بعد الخصم لا يمكن أن يكون سالباً"],
    },
    imageCover: {
      type: String,
      required: [true, "صورة المنتج الرئيسية مطلوبة"],
    },
    images: [String],
    category: {
      type: mongoose.Schema.ObjectId,
      ref: "Category",
      required: [true, "المنتج يجب أن يتبع لقسم معين"],
    },
    brand: {
      type: mongoose.Schema.ObjectId,
      ref: "Brand",
    },
    ratingsAverage: {
      type: Number,
      min: [1, "التقييم لا يقل عن 1"],
      max: [5, "التقييم لا يزيد عن 5"],
      default: 0,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
