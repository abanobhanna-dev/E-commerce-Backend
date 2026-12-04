const path = require("path");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const slugify = require("slugify");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const Brand = require("../models/BrandModel");
const Product = require("../models/productModel");

let Category;
try {
  Category = require("../models/categoryModel");
} catch (err) {
  const categorySchema = new mongoose.Schema(
    {
      name: { type: String, required: true, unique: true },
      slug: { type: String, lowercase: true },
      image: String,
    },
    { timestamps: true },
  );
  Category =
    mongoose.models.Category || mongoose.model("Category", categorySchema);
}

const brandsData = [
  {
    name: "DELL",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/48/Dell_Logo.svg",
  },
  {
    name: "SONY",
    image: "https://upload.wikimedia.org/wikipedia/commons/c/ca/Sony_logo.svg",
  },
  {
    name: "Lenovo",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/b/b8/Lenovo_logo_2015.svg",
  },
  {
    name: "Apple",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
  },
  {
    name: "Canon",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/0a/Canon_wordmark.svg",
  },
  {
    name: "Infinix",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/3/3e/Infinix_logo.svg",
  },
  {
    name: "realme",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/9/91/Realme_logo.svg",
  },
  {
    name: "HONOR",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Honor_logo.svg",
  },
  {
    name: "NOKIA",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/02/Nokia_wordmark.svg",
  },
  {
    name: "oppo",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/0a/OPPO_LOGO_2019.svg",
  },
  {
    name: "HUAWEI",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/04/Huawei_Standard_logo.svg",
  },
  {
    name: "Xiaomi",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/2/29/Xiaomi_logo.svg",
  },
];

const buildProductsByBrand = (brandMap, categoryId) => [
  // DELL
  {
    title: "DELL Inspiron 15 Laptop Core i7 16GB RAM 512GB SSD",
    description:
      "لابتوب ديل إنسبيرون 15 بمعالج Core i7 وذاكرة 16 جيجا وهارد SSD 512 جيجا مناسب للشغل والدراسة.",
    price: 28500,
    priceAfterDiscount: 26900,
    stock: 15,
    ratingsAverage: 4.6,
    imageCover:
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80",
    category: categoryId,
    brand: brandMap["DELL"],
  },
  {
    title: "DELL Latitude 5420 Business Laptop Core i5",
    description:
      "لابتوب ديل لاتيتيود عملي وخفيف للبرمجة وإدارة الأعمال ببطارية قوية وشاشة 14 بوصة.",
    price: 22400,
    stock: 10,
    ratingsAverage: 4.4,
    imageCover:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80",
    category: categoryId,
    brand: brandMap["DELL"],
  },

  // SONY
  {
    title: "SONY WH-1000XM5 Wireless Noise Canceling Headphones",
    description:
      "سماعة سوني لاسلكية بعزل ضوضاء احترافي وصوت نقي ومريحة للاستخدام الطويل.",
    price: 11200,
    priceAfterDiscount: 10400,
    stock: 20,
    ratingsAverage: 4.8,
    imageCover:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    category: categoryId,
    brand: brandMap["SONY"],
  },
  {
    title: "SONY PlayStation 5 Console Standard Edition",
    description:
      "جهاز بلايستيشن 5 من سوني بأداء سريع ورسوميات عالية الدقة وتجربة لعب سلسة.",
    price: 26500,
    stock: 8,
    ratingsAverage: 4.9,
    imageCover:
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80",
    category: categoryId,
    brand: brandMap["SONY"],
  },

  // Lenovo
  {
    title: "Lenovo IdeaPad Slim 3 Laptop Ryzen 7 16GB RAM",
    description:
      "لابتوب لينوفو آيدياباد نحيف وسريع بمعالج Ryzen 7 مناسب للتطوير وتعدد المهام.",
    price: 24900,
    priceAfterDiscount: 23500,
    stock: 12,
    ratingsAverage: 4.5,
    imageCover:
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80",
    category: categoryId,
    brand: brandMap["Lenovo"],
  },
  {
    title: "Lenovo Legion 5 Gaming Laptop RTX 4060",
    description:
      "لابتوب لينوفو ليجن للألعاب والتصميم الثقيل بكارت شاشة قوي ونظام تبريد متطور.",
    price: 44000,
    stock: 6,
    ratingsAverage: 4.7,
    imageCover:
      "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80",
    category: categoryId,
    brand: brandMap["Lenovo"],
  },

  // Apple
  {
    title: "Apple iPhone 15 128GB Dual SIM Smartphone",
    description:
      "موبايل آيفون 15 سعة 128 جيجا بكاميرا متطورة وأداء سريع وشاشة Super Retina XDR.",
    price: 39500,
    priceAfterDiscount: 37900,
    stock: 14,
    ratingsAverage: 4.8,
    imageCover:
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&q=80",
    category: categoryId,
    brand: brandMap["Apple"],
  },
  {
    title: "Apple MacBook Air M2 13-inch 8GB 256GB SSD",
    description:
      "ماك بوك إير بمعالج Apple M2 تصميم نحيف جداً وبطارية تدوم طوال اليوم.",
    price: 48500,
    stock: 7,
    ratingsAverage: 4.9,
    imageCover:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80",
    category: categoryId,
    brand: brandMap["Apple"],
  },

  // Canon
  {
    title: "Canon EOS R50 Mirrorless Camera with 18-45mm Lens",
    description:
      "كاميرا كانون ميرورليس مناسبة للتصوير الفوتوغرافي وصناعة المحتوى بجودة عالية.",
    price: 34200,
    stock: 9,
    ratingsAverage: 4.7,
    imageCover:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
    category: categoryId,
    brand: brandMap["Canon"],
  },
  {
    title: "Canon PIXMA Wireless Inkjet Printer All-in-One",
    description:
      "طابعة كانون لاسلكية للطباعة والنسخ والمسح الضوئي بجودة واضحة للمنزل والمكتب.",
    price: 5400,
    stock: 18,
    ratingsAverage: 4.3,
    imageCover:
      "https://images.unsplash.com/photo-1612815154858-ac3c4e6372cd?w=800&q=80",
    category: categoryId,
    brand: brandMap["Canon"],
  },

  // Infinix
  {
    title: "Infinix Note 40 Pro 256GB 8GB RAM Smartphone",
    description:
      "موبايل إنفينيكس نوت 40 برو بشاشة منحنية وكاميرا بدقة عالية وشحن سريع.",
    price: 11800,
    stock: 22,
    ratingsAverage: 4.4,
    imageCover:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80",
    category: categoryId,
    brand: brandMap["Infinix"],
  },

  // realme
  {
    title: "realme 12 Plus 5G 256GB 8GB RAM Smartphone",
    description:
      "موبايل ريلمي 12 بلس بتصميم أنيق وأداء مستقر وبطارية كبيرة للاستخدام اليومي.",
    price: 12900,
    stock: 16,
    ratingsAverage: 4.5,
    imageCover:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80",
    category: categoryId,
    brand: brandMap["realme"],
  },

  // HONOR
  {
    title: "HONOR X9b 5G 256GB 12GB RAM Smartphone",
    description:
      "موبايل هونر X9b بشاشة مقاومة للصدمات وذاكرة 12 جيجا وبطارية قوية.",
    price: 15600,
    stock: 11,
    ratingsAverage: 4.6,
    imageCover:
      "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&q=80",
    category: categoryId,
    brand: brandMap["HONOR"],
  },

  // NOKIA
  {
    title: "NOKIA G42 5G 128GB 6GB RAM Smartphone",
    description:
      "موبايل نوكيا G42 بتصميم متين وتجربة أندرويد سلسة ومناسبة للاستخدام اليومي.",
    price: 8900,
    stock: 19,
    ratingsAverage: 4.2,
    imageCover:
      "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&q=80",
    category: categoryId,
    brand: brandMap["NOKIA"],
  },

  // oppo
  {
    title: "OPPO Reno 11F 5G 256GB 8GB RAM Smartphone",
    description:
      "موبايل أوبو رينو 11F بتصميم عصري وشاشة AMOLED وكاميرا بورتريه واضحة.",
    price: 14200,
    stock: 13,
    ratingsAverage: 4.5,
    imageCover:
      "https://images.unsplash.com/photo-1567581935884-334972355ca6?w=800&q=80",
    category: categoryId,
    brand: brandMap["oppo"],
  },

  // HUAWEI
  {
    title: "HUAWEI MatePad 11.5 Tablet 128GB Wi-Fi",
    description:
      "تابلت هواوي ميت باد 11.5 بشاشة واسعة ومعدل تحديث عالٍ للقراءة والمذاكرة.",
    price: 16800,
    stock: 10,
    ratingsAverage: 4.6,
    imageCover:
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&q=80",
    category: categoryId,
    brand: brandMap["HUAWEI"],
  },

  // Xiaomi
  {
    title: "Xiaomi Redmi Note 13 Pro 256GB 8GB RAM",
    description:
      "موبايل شاومي ريدمي نوت 13 برو بكاميرا عالية الدقة وشاشة 120Hz وأداء ممتاز.",
    price: 13400,
    priceAfterDiscount: 12750,
    stock: 25,
    ratingsAverage: 4.6,
    imageCover:
      "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800&q=80",
    category: categoryId,
    brand: brandMap["Xiaomi"],
  },
];

const seedBrandsAndProducts = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI غير موجود في ملف .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("تم الاتصال بقاعدة البيانات بنجاح...");

    let defaultCategory = await Category.findOne();
    if (!defaultCategory) {
      defaultCategory = await Category.create({
        name: "Electronics",
        slug: "electronics",
        image:
          "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&q=80",
      });
    }

    const brandMap = {};
    for (const item of brandsData) {
      const slug = slugify(item.name, { lower: true, strict: true });
      const brandDoc = await Brand.findOneAndUpdate(
        { name: item.name },
        { $set: { name: item.name, slug, image: item.image } },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
      brandMap[item.name] = brandDoc._id;
    }
    console.log(`تم تجهيز ${brandsData.length} براند بنجاح.`);

    const products = buildProductsByBrand(brandMap, defaultCategory._id);
    for (const prod of products) {
      const slug = slugify(prod.title, { lower: true, strict: true });
      await Product.findOneAndUpdate(
        { slug },
        { $set: { ...prod, slug } },
        { upsert: true, returnDocument: "after", runValidators: true },
      );
    }
    console.log(`تم تجهيز ${products.length} منتج مرتبط بالبراندات بنجاح.`);

    process.exit(0);
  } catch (err) {
    console.error("حدث خطأ أثناء إدخال البيانات:", err.message);
    process.exit(1);
  }
};

seedBrandsAndProducts();
