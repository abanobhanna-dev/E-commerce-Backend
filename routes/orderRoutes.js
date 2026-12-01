const express = require("express");
const router = express.Router();

const {
  createCashOrder,
  getUserOrders,
  getAllOrders,
  checkoutSession,
  updateOrderToPaid,
  updateOrderToDelivered,
} = require("../controllers/orderController");

const { protect, restrictTo } = require("../middlewares/authMiddleware");

// كل routes الأوردرات محتاجة مستخدم مسجل دخول
router.use(protect);

// جلب طلبات المستخدم الحالي
router.get("/my-orders", getUserOrders);
router.get("/user-orders", getUserOrders);

// جلسة الدفع الإلكتروني
router.post("/checkout-session", checkoutSession);
router.post("/checkout-session/:cartId", checkoutSession);

// تحديث حالة الدفع والتوصيل (للأدمن فقط)
router.put("/:id/pay", restrictTo("admin"), updateOrderToPaid);
router.put("/:id/deliver", restrictTo("admin"), updateOrderToDelivered);

// جلب كل الطلبات (للأدمن فقط) أو إنشاء طلب كاش
router.route("/").get(restrictTo("admin"), getAllOrders).post(createCashOrder);

// إنشاء طلب كاش من cartId محدد
router.post("/:cartId", createCashOrder);

module.exports = router;
