const express = require("express");
const {
  getProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { uploadSingleImage } = require("../utils/uploadImage");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

const reviewRouter = require("./reviewRoutes");

const router = express.Router();

// Nested routes for reviews on a specific product
router.use("/:productId/reviews", reviewRouter);

// جلب كل المنتجات أو إضافة منتج جديد (للأدمن فقط)
router
  .route("/")
  .get(getProducts)
  .post(
    protect,
    restrictTo("admin"),
    uploadSingleImage("imageCover"),
    createProduct,
  );

// جلب منتج محدد، تعديله، أو حذفه (التعديل والحذف للأدمن فقط)
router
  .route("/:id")
  .get(getProduct)
  .put(
    protect,
    restrictTo("admin"),
    uploadSingleImage("imageCover"),
    updateProduct,
  )
  .delete(protect, restrictTo("admin"), deleteProduct);

module.exports = router;
