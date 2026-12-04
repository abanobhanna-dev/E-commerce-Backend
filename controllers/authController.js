const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendEmail");
const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET_KEY, {
    expiresIn: process.env.JWT_EXPIRE_TIME || "90d",
  });
};

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ status: "fail", message: "البريد الإلكتروني مستخدم من قبل" });
    }

    // تشفير الباسورد هنا بوضوح وسهولة
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name,
      slug: name.toLowerCase().split(" ").join("-"),
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      status: "success",
      message: "تم إنشاء الحساب بنجاح",
      data: { userId: newUser._id, name: newUser.name, email: newUser.email },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        status: "fail",
        message: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
    }

    // 1. توليد التوكن هنا (تأكد إن دالة createToken موجودة وفوق في الملف)
    const token = createToken(user._id);

    res.status(200).json({
      status: "success",
      message: "تم تسجيل الدخول بنجاح",
      token, // 2. إرجاع الـ token هنا عشان يظهر في البوستمان
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    // 1. التأكد من وجود الإيميل في البادي
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: "لا يوجد مستخدم بهذا البريد الإلكتروني",
      });
    }

    // 2. توليد كود عشوائي من 6 أرقام
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // تشفير الكود وتحديد مدة صلاحيته 10 دقائق
    user.passwordResetCode = crypto
      .createHash("sha256")
      .update(resetCode)
      .digest("hex");
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 دقائق
    user.passwordResetVerified = false;

    await user.save({ validateBeforeSave: false });

    // 3. إرسال الكود عبر البريد الإلكتروني باستخدام Nodemailer
    try {
      const message = `مرحباً ${user.name || "مستخدمنا العزيز"}،\n\nلقد طلبت إعادة تعيين كلمة المرور الخاصة بك.\nرمز التحقق الخاص بك هو: ${resetCode}\n\nهذا الرمز صالح لمدة 10 دقائق فقط.`;

      await sendEmail({
        email: user.email,
        subject: "رمز إعادة تعيين كلمة المرور",
        message: message,
      });

      res.status(200).json({
        status: "success",
        message: "تم إرسال كود استعادة كلمة المرور إلى البريد الإلكتروني بنجاح",
      });
    } catch (emailError) {
      console.log("errrrrrrrror", emailError);
      // لو حصل خطأ في الإرسال، بنلغي الداتا المؤقتة عشان النظام يفضل سليم
      user.passwordResetCode = undefined;
      user.passwordResetExpires = undefined;
      user.passwordResetVerified = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        status: "error",
        message: emailError.message,
      });
    }
  } catch (err) {
    console.log("errorrrrrrrrrr", err);
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.verifyResetCode = async (req, res) => {
  try {
    // 1. تشفير الكود اللي جاي من الـ Body بنفس الطريقة اللي خزنناه بيها
    const hashedResetCode = crypto
      .createHash("sha256")
      .update(req.body.resetCode)
      .digest("hex");

    // 2. البحث عن المستخدم وإتاحة الكود بشرط عدم انتهاء صلاحيته
    const user = await User.findOne({
      passwordResetCode: hashedResetCode,
      passwordResetExpires: { $gt: Date.now() }, // التأكد إن الوقت لسه منتهيوش
    });

    if (!user) {
      return res.status(400).json({
        status: "fail",
        message: "كود الإستعادة غير صحيح أو انتهت صلاحيته",
      });
    }

    // 3. تحديث حالة التحقق لتصبح صحيحة
    user.passwordResetVerified = true;
    await user.save();

    res.status(200).json({
      status: "success",
      message: "تم التحقق من الكود بنجاح، يمكنك الآن تعيين كلمة مرور جديدة",
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    // 1. البحث عن المستخدم بشرط أن يكون قد تم التحقق من الكود (`passwordResetVerified: true`)
    const user = await User.findOne({
      email: req.body.email,
      passwordResetVerified: true,
    });

    if (!user) {
      return res.status(400).json({
        status: "fail",
        message: "لم يتم التحقق من البريد الإلكتروني أو أن العملية غير مسموحة",
      });
    }

    // 2. تحديث كلمة المرور وتشفيبرها بـ bcrypt
    user.password = await bcrypt.hash(req.body.newPassword, 12);

    // 3. مسح حقول إعادة التعيين لكي لا يتم استخدامها مرة أخرى
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;
    user.passwordResetVerified = undefined;

    await user.save();

    res.status(200).json({
      status: "success",
      message: "تم تغيير كلمة المرور بنجاح، يمكنك تسجيل الدخول الآن",
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.updateLoggedUserPassword = async (req, res) => {
  try {
    // 1. الحصول على المستخدم من الـ request (اللي جابه الـ middleware بتاع الـ protect)
    const user = await User.findById(req.user._id);

    // 2. التحقق من صحة الباسورد القديم المدخل
    const isPasswordCorrect = await bcrypt.compare(
      req.body.currentPassword,
      user.password,
    );
    if (!isPasswordCorrect) {
      return res.status(400).json({
        status: "fail",
        message: "كلمة المرور الحالية غير صحيحة",
      });
    }

    // 3. تحديث الباسورد الجديد وتشفريه
    user.password = await bcrypt.hash(
      req.body.passwordConfirm || req.body.newPassword,
      12,
    );
    // أو لو بتستقبل الباسورد الجديد مباشرة في حقل `password`:
    // user.password = await bcrypt.hash(req.body.password, 12);

    await user.save();

    res.status(200).json({
      status: "success",
      message: "تم تغيير كلمة المرور بنجاح، يرجى تسجيل الدخول مرة أخرى",
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.updateLoggedUserData = async (req, res) => {
  try {
    // 1. تحديث البيانات المسموح بتعديلها فقط (الاسم والإيميل) عشان اليوزر ميعملش تغيير للرول أو الباسورد من هنا
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: req.body.name,
        email: req.body.email,
      },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      status: "success",
      message: "تم تحديث البيانات بنجاح",
      data: { user: updatedUser },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({
      status: "success",
      results: users.length,
      data: { users },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.verifyToken = async (req, res) => {
  try {
    // بما إن الـ Route ده هيكون محمي بالـ protect middleware،
    // فلو وصل هنا معناه إن التوكن سليم 100% واليوزر موجود في req.user
    res.status(200).json({
      status: "success",
      message: "التوكن سليم والمستخدم معتمد",
      data: {
        user: req.user,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: "لا يوجد مستخدم بهذا الـ ID",
      });
    }
    res.status(200).json({
      status: "success",
      data: { user },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};

exports.updateUserById = async (req, res) => {
  try {
    const allowedFields = {};
    if (req.body.name) allowedFields.name = req.body.name;
    if (req.body.email) allowedFields.email = req.body.email;
    if (req.body.role) allowedFields.role = req.body.role;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      allowedFields,
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        status: "fail",
        message: "لا يوجد مستخدم بهذا الـ ID",
      });
    }

    res.status(200).json({
      status: "success",
      message: "تم تحديث بيانات المستخدم بنجاح",
      data: { user: updatedUser },
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};

exports.deleteUserById = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({
        status: "fail",
        message: "لا يوجد مستخدم بهذا الـ ID",
      });
    }

    res.status(200).json({
      status: "success",
      message: "تم حذف المستخدم بنجاح",
    });
  } catch (err) {
    res.status(400).json({ status: "error", message: err.message });
  }
};
