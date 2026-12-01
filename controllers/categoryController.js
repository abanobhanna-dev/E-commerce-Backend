const Category = require("../models/Category");
const slugify = require("slugify");
const ApiError = require("../utils/apiError");

// @desc    Get list of categories
// @route   GET /api/v1/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    res.status(200).json({
      status: "success",
      results: categories.length,
      data: categories,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Get specific category by id
// @route   GET /api/v1/categories/:id
// @access  Public
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new ApiError("القسم غير موجود بهذا الـ ID", 404));
    }
    res.status(200).json({
      status: "success",
      data: category,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Create category
// @route   POST /api/v1/categories
// @access  Private
exports.createCategory = async (req, res, next) => {
  try {
    if (req.body.name) {
      req.body.slug = slugify(req.body.name);
    }
    const newCategory = await Category.create(req.body);
    res.status(201).json({
      status: "success",
      data: newCategory,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};