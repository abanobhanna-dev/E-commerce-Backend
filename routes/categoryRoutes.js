const router = require("express").Router();
const Category = require("../models/Category");

// 1. GET: جلب كل الأقسام
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).json({
      status: "success",
      results: categories.length,
      data: categories,
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// 2. GET: جلب قسم محدد بالـ ID (Get Specific Category)
router.get("/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res
        .status(404)
        .json({ status: "fail", message: "القسم غير موجود" });
    }
    res.status(200).json({ status: "success", data: category });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
});

// 3. POST: إضافة قسم جديد
router.post("/", async (req, res) => {
  try {
    const newCategory = await Category.create(req.body);
    res.status(201).json({ status: "success", data: newCategory });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
});
const subCategoryRoute = require("./subCategoryRoute");
router.use("/:categoryId/subcategories", subCategoryRoute);
module.exports = router;
