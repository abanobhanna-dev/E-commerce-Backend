const express = require("express");
const {
  getProducts,
  createProduct,
  getProduct,
} = require("../controllers/productController");
const { uploadSingleImage } = require("../utils/uploadImage");

const reviewRouter = require("./reviewRoutes");

const router = express.Router();

// Nested routes for reviews on a specific product
router.use("/:productId/reviews", reviewRouter);

// جلب كل المنتجات أو إضافة منتج جديد
router
  .route("/")
  .get(getProducts)
  .post(uploadSingleImage("imageCover"), createProduct);

// جلب منتج محدد بالـ ID
router.route("/:id").get(getProduct);

module.exports = router;
