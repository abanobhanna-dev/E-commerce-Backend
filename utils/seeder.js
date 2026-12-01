const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("../models/productModel");
const Category = require("../models/Category");

dotenv.config({ path: ".env" });

mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log("📦 Database Connected for Smart Seeding...");
});

// خريطة صور حسب categorySlug عشان كل منتج ياخد صورة قريبة من قسمه
const categoryFallbackImages = {
  electronics:
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
  "clothing-and-fashion":
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  "home-appliances":
    "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
  "personal-care":
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80",
};

// روابط صور مخصصة لمنتجات مختارة لزيادة التنوع
const specificImages = {
  "macbook.jpg":
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
  "s24.jpg":
    "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80",
  "airpods.jpg":
    "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80",
  "monitor.jpg":
    "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
  "keyboard.jpg":
    "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80",
  "iphone15.jpg":
    "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80",
  "ps5.jpg":
    "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80",
  "iwatch.jpg":
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
  "ipad.jpg":
    "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=800&q=80",
  "mouse.jpg":
    "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
  "camera.jpg":
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
  "shirt.jpg":
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
  "jeans.jpg":
    "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
  "jacket.jpg":
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
  "sneakers.jpg":
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  "tshirt.jpg":
    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  "hoodie.jpg":
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
  "coffee.jpg":
    "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80",
  "perfume.jpg":
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
};

const products = [
  // --- قسم الإلكترونيات (electronics) - 13 منتج ---
  {
    title: "لابتوب ماك بوك برو M3",
    slug: "macbook-pro-m3",
    description:
      "أقوى لابتوب للمهندسين والمصممين بشاشة ريتينا خرافية وبطارية تدوم طويلاً.",
    price: 75000,
    imageCover: "macbook.jpg",
    categorySlug: "electronics",
  },
  {
    title: "موبايل سامسونج S24 ألترا",
    slug: "samsung-s24-ultra",
    description: "هاتف ذكي بمواصفات جبارة وكاميرا احترافية وقلم ستايلس مدمج.",
    price: 48000,
    imageCover: "s24.jpg",
    categorySlug: "electronics",
  },
  {
    title: "سماعات أبل أيربودز برو 2",
    slug: "airpods-pro-2",
    description: "سماعات لاسلكية بعمل عزل ضوضاء ممتاز وصوت نقدي عالي الجودة.",
    price: 9500,
    imageCover: "airpods.jpg",
    categorySlug: "electronics",
  },
  {
    title: "شاشة ديل ألعاب 27 بوصة",
    slug: "dell-gaming-monitor",
    description:
      "شاشة كمبيوتر احترافية بمعدل تحديث عالي مخصصة للالعاب والبرمجة.",
    price: 14000,
    imageCover: "monitor.jpg",
    categorySlug: "electronics",
  },
  {
    title: "كيبورد ميكانيكال آر جي بي",
    slug: "mechanical-rgb-keyboard",
    description: "لوحة مفاتيح ميكانيكية بإضاءة آر جي بي وسرعة استجابة عالية.",
    price: 3500,
    imageCover: "keyboard.jpg",
    categorySlug: "electronics",
  },
  {
    title: "موبايل آيفون 15 برو ماكس",
    slug: "iphone-15-pro-max",
    description: "أحدث هواتف آبل بتصميم تيتانيوم وكاميرا بيريسكوب.",
    price: 62000,
    imageCover: "iphone15.jpg",
    categorySlug: "electronics",
  },
  {
    title: "جهاز بلايستيشن 5",
    slug: "playstation-5",
    description: "منصة الألعاب المنزلية الأقوى بتجربة لعب واقعية خيالية.",
    price: 28000,
    imageCover: "ps5.jpg",
    categorySlug: "electronics",
  },
  {
    title: "ساعة أبل واتش ألترا 2",
    slug: "apple-watch-ultra-2",
    description: "ساعة ذكية متطورة للمغامرين بتصميم هيكل من التيتانيوم.",
    price: 32000,
    imageCover: "iwatch.jpg",
    categorySlug: "electronics",
  },
  {
    title: "تابلت آيباد برو 12.9 إنش",
    slug: "ipad-pro-12-9",
    description: "جهاز لوحي فائق الأداء بشاشة Liquid Retina XDR.",
    price: 45000,
    imageCover: "ipad.jpg",
    categorySlug: "electronics",
  },
  {
    title: "ماوس لاسلكي لوجيتك MX Master 3S",
    slug: "logitech-mx-master-3s",
    description: "ماوس احترافي مخصص للمصممين والمبرمجين بدقة تتبع عالية.",
    price: 4200,
    imageCover: "mouse.jpg",
    categorySlug: "electronics",
  },
  {
    title: "كاميرا كابتشر كانون EOS R6",
    slug: "canon-eos-r6",
    description: "كاميرا احترافية لتصوير الفيديوهات والصور بدقة مذهلة.",
    price: 85000,
    imageCover: "camera.jpg",
    categorySlug: "electronics",
  },
  {
    title: "راوتر واي فاي 6 ثنائي النطاق",
    slug: "wifi-6-router",
    description: "راوتر سريع لتغطية المنزل بالكامل بإشارات إنترنت مستقرة.",
    price: 3100,
    imageCover: "router.jpg",
    categorySlug: "electronics",
  },
  {
    title: "هاردسيسك خارجي 2 تيرا SSD",
    slug: "external-ssd-2tb",
    description: "قرص تخزين سريع جداً لنقل البيانات وحفظ الملفات الكبيرة.",
    price: 5800,
    imageCover: "ssd.jpg",
    categorySlug: "electronics",
  },

  // --- قسم ملابس وأزياء (clothing-and-fashion) - 13 منتج ---
  {
    title: "قميص رجالي كلاسيك رسمي",
    slug: "classic-mens-shirt",
    description: "قميص أنيق مصمم من أجود أنواع القطن لراحتك طوال اليوم.",
    price: 850,
    imageCover: "shirt.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "بنطلون جينز رجالي استريتش",
    slug: "mens-stretch-jeans",
    description: "بنطلون جينز عصري مريح ومناسب لجميع الخروجات اليومية.",
    price: 1200,
    imageCover: "jeans.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "جاكيت شتوي مبطن",
    slug: "winter-padded-jacket",
    description: "جاكيت ثقيل ومقاوم للرياح ليدفئك في ليالي الشتاء الباردة.",
    price: 2500,
    imageCover: "jacket.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "سويت شيرت كاجوال بتصميم مميز",
    slug: "casual-mens-sweatshirt",
    description: "سويت شيرت قطني ناعم بتصميم عصري شبابي أنيق.",
    price: 950,
    imageCover: "sweatshirt.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "حذاء رياضي كاجوال للجري",
    slug: "casual-running-sneakers",
    description: "حذاء خفيف ومريح جداً للجري والمشي لمسافات طويلة.",
    price: 1800,
    imageCover: "sneakers.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "تيشيرت أساسي قطن 100%",
    slug: "basic-cotton-tshirt",
    description: "تيشيرت صيفي مريح بتصميم بسيط يناسب الإطلالات اليومية.",
    price: 450,
    imageCover: "tshirt.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "بليزر رجالي شتوي كاجوال",
    slug: "mens-casual-blazer",
    description: "بليزر أنيق للمناسبات الرسمية وشبه الرسمية.",
    price: 2200,
    imageCover: "blazer.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "بنطلون قماش تشينو",
    slug: "chino-pants-mens",
    description: "بنطلون قماشي مريح وعصري لإطلالة كاجوال ممتازة.",
    price: 980,
    imageCover: "chino.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "هودي صوف ثقيل",
    slug: "heavy-fleece-hoodie",
    description: "هودي دافئ ومريح للأيام الباردة والطلعات السريعة.",
    price: 1350,
    imageCover: "hoodie.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "حذاء كلاسيكي رجالي جلد",
    slug: "mens-leather-formal-shoes",
    description: "حذاء رسمي مصمم من الجلد الطبيعي للمناسبات وأوقات العمل.",
    price: 2100,
    imageCover: "formal-shoes.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "شورت رياضي للتدريب",
    slug: "mens-training-shorts",
    description: "شورت خفيف مخصص للتمرين والجيم والأنشطة الرياضية.",
    price: 500,
    imageCover: "shorts.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "جاكيت جينز شبابي",
    slug: "mens-denim-jacket",
    description: "جاكيت جينز أنيق يعطي مظهراً عصرياً وجذاباً.",
    price: 1650,
    imageCover: "denim-jacket.jpg",
    categorySlug: "clothing-and-fashion",
  },
  {
    title: "حزام جلد طبيعي فاخر",
    slug: "genuine-leather-belt",
    description: "حزام أنيق من الجلد الطبيعي المتين مع إبزيم معدني قوي.",
    price: 400,
    imageCover: "belt.jpg",
    categorySlug: "clothing-and-fashion",
  },

  // --- قسم أجهزة منزلية (home-appliances) - 12 منتج ---
  {
    title: "خلاط كهربائي متعدد السرعات",
    slug: "multi-speed-blender",
    description: "خلاط قوي ومثالي لتحضير العصائر والشوربات بسرعة وسهولة.",
    price: 2200,
    imageCover: "blender.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "ماكينة قهوة إسبريسو",
    slug: "espresso-coffee-machine",
    description: "استمتع بمذاق القهوة الأصلي كل صباح بضغطة زر واحدة.",
    price: 5500,
    imageCover: "coffee.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "مكواة بخار للملابس",
    slug: "steam-clothes-iron",
    description: "مكواة ذكية تطلق بخار كثيف لإزالة أصلب التجاعيد بسرعة.",
    price: 1600,
    imageCover: "iron.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "ميكروويف رقمي بشاشة تحكم",
    slug: "digital-microwave-oven",
    description: "ميكروويف بسعة كبيرة وبرامج تسخين وطهي متعددة.",
    price: 6500,
    imageCover: "microwave.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "قلاية هوائية بدون زيت (أير فرير)",
    slug: "air-fryer-digital",
    description: "قلاية صحية لطهي القرمشة الشهية بدون زيت وبأقل سعرات.",
    price: 4800,
    imageCover: "airfryer.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "مكنسة كهربائية برميلية قوية",
    slug: "powerful-vacuum-cleaner",
    description: "مكنسة بشفط عالي لتنظيف السجاد والأرضيات بكفاءة.",
    price: 5200,
    imageCover: "vacuum.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "كاتل مياه كهربائي ستانلس ستيل",
    slug: "electric-kettle-stainless",
    description: "غلاية مياه سريعة الفصل وآمنة للاستخدام اليومي.",
    price: 950,
    imageCover: "kettle.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "محضرة طعام شاملة (فود براسيسور)",
    slug: "all-in-one-food-processor",
    description: "جهاز متعدد الاستخدامات للتقطيع والعصر والعجن.",
    price: 4200,
    imageCover: "foodprocessor.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "مروحة ستاند عمودية بريموت",
    slug: "standing-electric-fan",
    description: "مروحة قوية وصامتة لتوزيع الهواء ببرودة منعشة.",
    price: 1800,
    imageCover: "fan.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "صانعة ساندويتشات ووافل",
    slug: "sandwich-and-waffle-maker",
    description: "جهاز عملي لتحضير وجبات الإفطار السريعة والشهية.",
    price: 1250,
    imageCover: "sandwichmaker.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "عصارة فواكه طازجة برتقال وجزر",
    slug: "fresh-fruit-juicer",
    description: "عصارة قوية لاستخلاص العصائر الطبيعية الطازجة في ثوانٍ.",
    price: 3100,
    imageCover: "juicer.jpg",
    categorySlug: "home-appliances",
  },
  {
    title: "دفاية كهربائية زيت 11 ريشة",
    slug: "oil-filled-heater",
    description: "دفاية آمنة ومريحة لتدفئة الغرف الكبيرة في الشتاء.",
    price: 3900,
    imageCover: "heater.jpg",
    categorySlug: "home-appliances",
  },

  // --- قسم منتجات العناية الشخصية (personal-care) - 12 منتج ---
  {
    title: "ماكينة حلاقة الشعر واللحية للرجال",
    slug: "mens-hair-trimmer",
    description: "ماكينة احترافية متعددة الأمشاط لقص دقيق وتنعيم مثالي.",
    price: 1100,
    imageCover: "trimmer.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "فرشاة أسنان كهربائية ذكية",
    slug: "smart-electric-toothbrush",
    description: "فرشاة متطورة لحماية اللثة وتنظيف الأسنان بعمق فائق.",
    price: 1400,
    imageCover: "toothbrush.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "مجموعة العناية بالبشرة للرجال",
    slug: "mens-skincare-kit",
    description: "غسول ومرطب ومنظف عمقي لنضارة البشرة وحمايتها.",
    price: 900,
    imageCover: "skincare.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "مجفف شعر احترافي للسفر",
    slug: "travel-hair-dryer",
    description: "مجفف خفيف الوزن وسريع الأداء لتجفيف الشعر بكل سهولة.",
    price: 1300,
    imageCover: "hairdryer.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "جهاز إزالة الشعر للنساء ليزر منزلي",
    slug: "ipl-hair-removal-device",
    description: "جهاز آمن وفعال لإزالة الشعر طويل الأمد بتقنية الضوء.",
    price: 4500,
    imageCover: "ipl.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "مصفف شعر سيراميك احترافي",
    slug: "ceramic-hair-straightener",
    description: "مكوة شعر تسخن بسرعة لحماية الشعر وفرد مثالي.",
    price: 1700,
    imageCover: "straightener.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "ميزان رقمي ذكي لقياس الدهون والوزن",
    slug: "smart-digital-body-scale",
    description: "ميزان ذكي يرتبط بالهاتف لمتابعة اللياقة البدنية والوزن.",
    price: 850,
    imageCover: "scale.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "مجموعة عطور رجالية فاخرة",
    slug: "mens-luxury-perfume-set",
    description: "عطر راقٍ يدوم طويلاً برائحة منعشة وجذابة.",
    price: 2100,
    imageCover: "perfume.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "جهاز تدليك الرقبة والظهر الكهربائي",
    slug: "electric-neck-back-massager",
    description: "جهاز مريح لتخفيف آلام العضلات والتوتر بعد يوم شاق.",
    price: 1950,
    imageCover: "massager.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "قصافة ومشط عناية باللحية الفاخرة",
    slug: "beard-grooming-kit",
    description: "مجموعة متكاملة بزيت اللحية والمشط الخشبي للتنظيم.",
    price: 550,
    imageCover: "beardkit.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "فرشاة حرارية لتصفيف الشعر",
    slug: "hot-air-styling-brush",
    description: "فرشاة ذكية لتجفيف وتصفيف الشعر في نفس الوقت بسهولة.",
    price: 1500,
    imageCover: "hotbrush.jpg",
    categorySlug: "personal-care",
  },
  {
    title: "مفرمة شعر الجسم والمناطق الحساسة",
    slug: "body-groomer-sensitive",
    description: "ماكينة أمان كاملة مصممة خصيصاً للجسم بدون جروح.",
    price: 1200,
    imageCover: "bodygroomer.jpg",
    categorySlug: "personal-care",
  },
];

const importData = async () => {
  try {
    await Product.deleteMany();

    const categories = await Category.find();
    if (categories.length === 0) {
      console.log(
        "❌ No categories found! Please seed categories first using categorySeeder.js",
      );
      process.exit();
    }

    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.slug] = cat._id;
    });

    const defaultFallback =
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";

    const enrichedProducts = products.map((product) => {
      const categoryId = categoryMap[product.categorySlug] || categories[0]._id;
      const resolvedImage =
        specificImages[product.imageCover] ||
        categoryFallbackImages[product.categorySlug] ||
        defaultFallback;

      return {
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        ratingsAverage: 4.5,
        imageCover: resolvedImage,
        category: categoryId,
      };
    });

    await Product.insertMany(enrichedProducts);
    console.log(
      `✅ Smart Products Successfully Imported with Images! Total Products: ${enrichedProducts.length} 🚀`,
    );
    process.exit();
  } catch (error) {
    console.error("❌ Error with data import:", error);
    process.exit();
  }
};

importData();
