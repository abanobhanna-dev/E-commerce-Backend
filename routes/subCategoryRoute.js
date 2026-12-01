const express = require("express");
const {
  getSubCategories,
  getSubCategory,
  createSubCategory,
} = require("../controllers/subCategoryController");

// mergeParams: true مهمة جداً عشان نقدر نقرأ categoryId اللي جاي من الـ router بتاع الـ categories
const router = express.Router({ mergeParams: true });

router.route("/").get(getSubCategories).post(createSubCategory);
router.route("/:id").get(getSubCategory);

module.exports = router;
