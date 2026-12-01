const SubCategory = require("../models/SubCategoryModel");

// @desc    Get list of subcategories
// @route   GET /api/v1/subcategories
// @access  Public
exports.getSubCategories = async (req, res) => {
  try {
    let filterObject = {};
    // لو جاي مع الـ Request فلتر بالـ Category ID
    if (req.params.categoryId) filterObject.category = req.params.categoryId;

    const subcategories = await SubCategory.find(filterObject).populate({
      path: "category",
      select: "name -_id",
    });

    res.status(200).json({
      results: subcategories.length,
      data: subcategories,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Get specific subcategory by id
// @route   GET /api/v1/subcategories/:id
// @access  Public
exports.getSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const subcategory = await SubCategory.findById(id).populate({
      path: "category",
      select: "name -_id",
    });

    if (!subcategory) {
      return res
        .status(404)
        .json({ message: `No subcategory for this id ${id}` });
    }

    res.status(200).json({ data: subcategory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// @desc    Create subcategory
// @route   POST /api/v1/subcategories
// @access  Private (هنربطه بالصلاحيات لاحقاً)
exports.createSubCategory = async (req, res) => {
  try {
    const { name, category } = req.body;
    // لو الـ category مش باصي الـ ID في البودي، ناخده من الـ params لو موجود
    const categoryId = category || req.params.categoryId;

    const slug = name.toLowerCase().split(" ").join("-");

    const subCategory = await SubCategory.create({
      name,
      slug,
      category: categoryId,
    });

    res.status(201).json({ data: subCategory });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
