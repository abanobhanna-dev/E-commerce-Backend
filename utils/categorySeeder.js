const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Category = require("../models/Category");

// قراءة متغيرات البيئة من ملف .env الرئيسي
dotenv.config({ path: ".env" });

// الاتصال بقاعدة البيانات باستخدام MONGO_URI
mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log("Database Connected for Category Seeding...");
});

// الأقسام الوهمية
const categories = [
  { name: "إلكترونيات", slug: "electronics" },
  { name: "ملابس وأزياء", slug: "clothing-and-fashion" },
  { name: "أجهزة منزلية", slug: "home-appliances" },
  { name: "منتجات العناية الشخصية", slug: "personal-care" },
];

// دالة إضافة البيانات (Import Data)
const importData = async () => {
  try {
    await Category.create(categories);
    console.log("Categories Imported Successfully! 🚀");
    process.exit();
  } catch (error) {
    console.error("Error with importing categories:", error);
    process.exit();
  }
};

// دالة مسح البيانات (Destroy Data)
const destroyData = async () => {
  try {
    await Category.deleteMany();
    console.log("Categories Destroyed! 🗑️");
    process.exit();
  } catch (error) {
    console.error("Error with destroying categories:", error);
    process.exit();
  }
};

// التحقق من الأمر المرسل في التيرمنال (-i للإضافة أو -d للحذف)
if (process.argv[2] === "-i") {
  importData();
} else if (process.argv[2] === "-d") {
  destroyData();
}
