const Product = require("../models/productModel");
const slugify = require("slugify");
const ApiError = require("../utils/apiError");

// @desc    Get list of products (with category filtering support)
// @route   GET /api/v1/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    let filterObject = {};
    if (req.query.category) {
      filterObject.category = req.query.category;
    }

    const products = await Product.find(filterObject).populate(
      "category",
      "name",
    );

    res.status(200).json({
      status: "success",
      results: products.length,
      data: products,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Get specific product by id
// @route   GET /api/v1/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "category",
      "name",
    );
    if (!product) {
      return next(new ApiError("المنتج غير موجود بهذا الـ ID", 404));
    }
    res.status(200).json({
      status: "success",
      data: product,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Create product
// @route   POST /api/v1/products
// @access  Private
exports.createProduct = async (req, res, next) => {
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title);
    }
    if (req.file) {
      req.body.imageCover = req.file.path;
    }
    const newProduct = await Product.create(req.body);
    res.status(201).json({
      status: "success",
      data: newProduct,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Update specific product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    if (req.body.title) {
      req.body.slug = slugify(req.body.title);
    }
    if (req.file) {
      req.body.imageCover = req.file.path;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );

    if (!updatedProduct) {
      return next(new ApiError("المنتج غير موجود بهذا الـ ID", 404));
    }

    res.status(200).json({
      status: "success",
      data: updatedProduct,
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};

// @desc    Delete specific product
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);

    if (!deletedProduct) {
      return next(new ApiError("المنتج غير موجود بهذا الـ ID", 404));
    }

    res.status(200).json({
      status: "success",
      message: "تم حذف المنتج بنجاح",
    });
  } catch (error) {
    next(new ApiError(error.message, 400));
  }
};
