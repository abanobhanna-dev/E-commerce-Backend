const router = require("express").Router();
const {
  signup,
  login,
  forgotPassword,
  verifyResetCode,
  resetPassword,
  updateLoggedUserPassword,
  updateLoggedUserData,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  verifyToken,
} = require("../controllers/authController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

router.post("/signup", signup);
router.post("/signin", login);
router.post("/forgotPassword", forgotPassword);
router.post("/verifyResetCode", verifyResetCode);
router.put("/resetPassword", resetPassword);
router.put("/updateMyPassword", protect, updateLoggedUserPassword);
router.put("/updateMe", protect, updateLoggedUserData);
router.get("/verifyToken", protect, verifyToken);

// مسارات إدارة المستخدمين (للأدمن فقط)
router.get("/getUsers", protect, restrictTo("admin"), getAllUsers);
router
  .route("/users/:id")
  .get(protect, restrictTo("admin"), getUserById)
  .put(protect, restrictTo("admin"), updateUserById)
  .delete(protect, restrictTo("admin"), deleteUserById);

module.exports = router;
