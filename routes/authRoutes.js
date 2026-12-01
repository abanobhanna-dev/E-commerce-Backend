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
  verifyToken,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

router.post("/signup", signup);
router.post("/signin", login);
router.post("/forgotPassword", forgotPassword);
router.post("/verifyResetCode", verifyResetCode);
router.put("/resetPassword", resetPassword);
router.put("/updateMyPassword", protect, updateLoggedUserPassword);
router.put("/updateMe", protect, updateLoggedUserData);
router.get("/getUsers", protect, getAllUsers);
router.get("/verifyToken", protect, verifyToken);
module.exports = router;
