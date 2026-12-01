const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware (تحديد حجم الـ JSON وتفعيل CORS)
app.use(express.json({ limit: "10kb" }));
app.use(cors());

// اتصال قاعدة البيانات
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce-project";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Database Connected Successfully!"))
  .catch((err) => console.log("❌ Database Connection Error:", err));

// تجربة راوت افتتاحي
app.get("/", (req, res) => {
  res.json({ message: "Server is running successfully!" });
});

// Mounting Routes
app.use("/api/v1/categories", require("./routes/categoryRoutes"));
app.use("/api/v1/products", require("./routes/productRoutes"));
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/subcategories", require("./routes/subCategoryRoute"));
app.use("/api/v1/brands", require("./routes/brandRoutes"));
app.use("/api/v1/addresses", require("./routes/addressRoutes"));
app.use("/api/v1/cart", require("./routes/cartRoutes"));
app.use("/api/v1/wishlist", require("./routes/wishlistRoutes"));
app.use("/api/v1/reviews", require("./routes/reviewRoutes"));
app.use("/api/v1/orders", require("./routes/orderRoutes"));
app.use("/api/v1/chat", require("./routes/chatRoutes"));

// معالجة المسارات غير الموجودة (404)
app.use((req, res) => {
  res.status(404).json({
    status: "fail",
    message: `Route ${req.originalUrl} not found on this server`,
  });
});

// Global Error Handler (إرجاع أي خطأ بصيغة JSON منظمة)
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message: err.message || "Internal Server Error",
  });
});

// تشغيل السيرفر محلياً، وتصدير app لبيئة Vercel Serverless
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
  });
}

module.exports = app;