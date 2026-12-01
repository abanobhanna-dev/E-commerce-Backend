const mongoose = require("mongoose");
const Product = require("./productModel");

const reviewSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: [150, "عنوان التقييم طويل جداً"],
    },
    ratings: {
      type: Number,
      min: [1, "أقل تقييم هو 1"],
      max: [5, "أعلى تقييم هو 5"],
      required: [true, "درجة التقييم مطلوبة"],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "التقييم يجب أن ينتمي لمستخدم"],
    },
    product: {
      type: mongoose.Schema.ObjectId,
      ref: "Product",
      required: [true, "التقييم يجب أن ينتمي لمنتج"],
    },
  },
  { timestamps: true },
);

// منع اليوزر من عمل أكتر من تقييم لنفس المنتج
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// حساب متوسط التقييم وعدد التقييمات للمنتج
reviewSchema.statics.calcAverageRatingsAndQuantity = async function (
  productId,
) {
  const result = await this.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: "$product",
        avgRatings: { $avg: "$ratings" },
        ratingsQuantity: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: Math.round(result[0].avgRatings * 10) / 10,
      ratingsQuantity: result[0].ratingsQuantity,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: 0,
      ratingsQuantity: 0,
    });
  }
};

// بعد حفظ تقييم جديد
reviewSchema.post("save", async function () {
  await this.constructor.calcAverageRatingsAndQuantity(this.product);
});

// بعد تعديل أو حذف تقييم
reviewSchema.post("findOneAndUpdate", async function (doc) {
  if (doc) {
    await doc.constructor.calcAverageRatingsAndQuantity(doc.product);
  }
});

reviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    await doc.constructor.calcAverageRatingsAndQuantity(doc.product);
  }
});

module.exports = mongoose.model("Review", reviewSchema);
