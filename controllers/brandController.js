const Brand = require("../models/BrandModel");
const ApiError = require("../utils/apiError");

// @desc    Get list of brands
// @route   GET /api/v1/brands
// @access  Public
exports.getBrands = async (req, res, next) => {
  try {
    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 5;
    const skip = (page - 1) * limit;

    const brands = await Brand.find({}).skip(skip).limit(limit);
    res.status(200).json({
      status: "success",
      results: brands.length,
      page,
      data: brands,
    });
  } catch (error) {
    next(new ApiError(error.message, 500));
  }
};

// @desc    Get specific brand by id
// @route   GET /api/v1/brands/:id
// @access  Public
exports.getBrand = async (req, res, next) => {
  try {
    const { id } = req.params;
    const brand = await Brand.findById(id);
    if (!brand) {
      return next(new ApiError(`No brand for this id ${id}`, 404));
    }
    res.status(200).json({
      status: "success",
      data: brand,
    });
  } catch (error) {
    next(new ApiError(error.message, 500));
  }
};

// @desc    Create brand
// @route   POST /api/v1/brands
// @access  Private
exports.createBrand = async (req, res, next) => {
  try {
    const name = req.body.name;
    const slug = name.toLowerCase().split(" ").join("-");
    const brand = await Brand.create({ name, slug });
    res.status(201).json({
      status: "success",
      data: brand,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};
