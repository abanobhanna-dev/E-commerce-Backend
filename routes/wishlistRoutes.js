const express = require("express");
const router = express.Router();

const {
  addProductToWishlist,
  removeProductFromWishlist,
  getLoggedUserWishlist,
} = require("../controllers/wishlistController");

// تأكد إن مسار واسم ميدل وير التحقق من التوكن مطابق لباقي الـ routes عندك (مثلاً cartRoutes.js)
const { protect } = require("../middlewares/authMiddleware");

router.use(protect);

router.route("/").post(addProductToWishlist).get(getLoggedUserWishlist);
router.delete("/:productId", removeProductFromWishlist);

module.exports = router;