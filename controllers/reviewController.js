const Review = require("../models/reviewModel");

// @desc    Get all reviews (or for a specific product if productId exists)
// @route   GET /api/v1/reviews  OR  GET /api/v1/products/:productId/reviews
// @access  Public
exports.getAllReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.params.productId) {
      filter.product = req.params.productId;
    }

    const reviews = await Review.find(filter)
      .populate({ path: "user", select: "name" })
      .populate({ path: "product", select: "title" });

    res.status(200).json({
      status: "success",
      results: reviews.length,
      data: {
        reviews,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get specific review by id
// @route   GET /api/v1/reviews/:id
// @access  Public
exports.getReviewById = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate({ path: "user", select: "name" })
      .populate({ path: "product", select: "title" });

    if (!review) {
      return res.status(404).json({
        status: "fail",
        message: "التقييم غير موجود",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        review,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Create review (supports nested route /products/:productId/reviews)
// @route   POST /api/v1/reviews  OR  POST /api/v1/products/:productId/reviews
// @access  Protected/User
exports.createReview = async (req, res) => {
  try {
    const productId = req.params.productId || req.body.product;

    const review = await Review.create({
      title: req.body.title,
      ratings: req.body.ratings,
      product: productId,
      user: req.user._id,
    });

    res.status(201).json({
      status: "success",
      message: "تم إضافة التقييم بنجاح",
      data: {
        review,
      },
    });
  } catch (err) {
    // خطأ تكرار التقييم لنفس اليوزر على نفس المنتج (Duplicate key code 11000)
    if (err.code === 11000) {
      return res.status(400).json({
        status: "fail",
        message: "لقد قمت بتقييم هذا المنتج من قبل",
      });
    }
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Update specific review (owner only)
// @route   PUT /api/v1/reviews/:id
// @access  Protected/User
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        status: "fail",
        message: "التقييم غير موجود",
      });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: "fail",
        message: "غير مسموح لك بتعديل تقييم لا يخصك",
      });
    }

    const updatedReview = await Review.findOneAndUpdate(
      { _id: req.params.id },
      {
        title: req.body.title !== undefined ? req.body.title : review.title,
        ratings:
          req.body.ratings !== undefined ? req.body.ratings : review.ratings,
      },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      status: "success",
      message: "تم تحديث التقييم بنجاح",
      data: {
        review: updatedReview,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Delete specific review (owner or admin)
// @route   DELETE /api/v1/reviews/:id
// @access  Protected/User-Admin
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        status: "fail",
        message: "التقييم غير موجود",
      });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        status: "fail",
        message: "غير مسموح لك بحذف هذا التقييم",
      });
    }

    await Review.findOneAndDelete({ _id: req.params.id });

    res.status(200).json({
      status: "success",
      message: "تم حذف التقييم بنجاح",
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
