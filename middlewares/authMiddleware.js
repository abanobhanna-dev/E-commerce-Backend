const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
  try {
    // 1. التأكد من وجود التوكن وهل يبدأ بـ Bearer
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        status: "fail",
        message: "أنت لست مسجل الدخول، يرجى تسجيل الدخول للوصول إلى هذه الصفحة",
      });
    }

    // 2. التحقق من صحة التوكن (Verification)
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    // 3. التحقق هل المستخدم ما زال موجوداً في القاعدة
    const currentUser = await User.findById(decoded.userId);
    if (!currentUser) {
      return res.status(401).json({
        status: "fail",
        message: "المستخدم المرتبط بهذا التوكن لم يعد موجوداً",
      });
    }

    // 4. حفظ بيانات المستخدم في الـ request لكي تستخدمها الدوال التالية
    req.user = currentUser;
    next();
  } catch (err) {
    res.status(401).json({
      status: "fail",
      message: "توكن غير صالح، يرجى تسجيل الدخول مرة أخرى",
    });
  }
};
// التحقق من صلاحيات المستخدم (مثلاً: admin فقط)
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: "fail",
        message: "غير مسموح لك بالوصول إلى هذا المسار، الصلاحية للمسؤولين فقط",
      });
    }
    next();
  };
};
