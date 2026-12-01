const { GoogleGenAI, Type } = require("@google/genai");
const jwt = require("jsonwebtoken");
const Product = require("../models/productModel");
const Order = require("../models/orderModel");
const User = require("../models/User");

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODELS = [
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractReplyText(response) {
  if (response?.text && String(response.text).trim()) {
    return String(response.text).trim();
  }
  const parts = response?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((p) => p?.text || "")
    .filter(Boolean)
    .join("\n")
    .trim();
}

function formatProductsFallback(products) {
  if (!products.length) {
    return "لم أجد منتجات مطابقة لبحثك حالياً في المتجر.";
  }
  const lines = products.map((p, i) => {
    const finalPrice =
      p.priceAfterDiscount && p.priceAfterDiscount > 0
        ? `${p.priceAfterDiscount} جنيه (بدلاً من ${p.price} جنيه)`
        : `${p.price} جنيه`;
    return `${i + 1}. **${p.title}** — السعر: ${finalPrice}`;
  });
  return `إليك المنتجات المتوفرة لدينا:\n${lines.join("\n")}`;
}

function formatOrdersFallback(orders) {
  if (!orders.length) {
    return "لا توجد طلبات مسجلة على حسابك حالياً.";
  }
  const lines = orders.map((o, i) => {
    const payStatus = o.isPaid ? "مدفوع" : "غير مدفوع";
    const delivStatus = o.isDelivered ? "تم التوصيل" : "قيد التوصيل";
    return `${i + 1}. طلب بقيمة **${o.totalOrderPrice} جنيه** — الدفع: ${payStatus} | التوصيل: ${delivStatus}`;
  });
  return `آخر طلباتك:\n${lines.join("\n")}`;
}

async function getOptionalUser(req) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id || decoded._id).select(
      "_id name email role",
    );
    return user || null;
  } catch {
    return null;
  }
}

async function searchProducts({ query, maxPrice, categoryName }) {
  const baseFilter = {};

  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    baseFilter.price = { $lte: Number(maxPrice) };
  }

  if (query && query.trim()) {
    const words = query
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 1);
    const pattern = words.length ? words.join("|") : query.trim();
    const regex = new RegExp(pattern, "i");
    baseFilter.$or = [{ title: regex }, { description: regex }];
  }

  let products = await Product.find(baseFilter)
    .populate("category", "name title")
    .select(
      "title slug price priceAfterDiscount stock ratingsAverage imageCover category",
    )
    .limit(6)
    .lean();

  // لو مفيش نتيجة بالبحث المحدد، هات أحدث المنتجات الموجودة في المتجر
  if (!products.length) {
    products = await Product.find({})
      .populate("category", "name title")
      .select(
        "title slug price priceAfterDiscount stock ratingsAverage imageCover category",
      )
      .limit(6)
      .lean();
  }

  if (categoryName && categoryName.trim()) {
    const catRegex = new RegExp(categoryName.trim(), "i");
    const filtered = products.filter((p) => {
      const catTitle = p.category?.name || p.category?.title || "";
      return catRegex.test(catTitle) || catRegex.test(p.title);
    });
    if (filtered.length) return filtered;
  }

  return products;
}

async function getMyOrders(userId) {
  return Order.find({ user: userId })
    .select(
      "_id totalOrderPrice paymentMethodType isPaid isDelivered paidAt deliveredAt createdAt",
    )
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
}

const toolsDeclaration = [
  {
    functionDeclarations: [
      {
        name: "searchProducts",
        description:
          "ابحث في منتجات المتجر المتاحة حسب الكلمة المفتاحية أو الفئة أو أقصى سعر.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: {
              type: Type.STRING,
              description: "كلمة بحث مثل شاشة، لابتوب، سماعة، أو اسم منتج",
            },
            maxPrice: {
              type: Type.NUMBER,
              description: "أقصى سعر مطلوب بالجنيه",
            },
            categoryName: {
              type: Type.STRING,
              description: "اسم القسم أو الفئة إن وُجد",
            },
          },
        },
      },
      {
        name: "getMyOrders",
        description:
          "استعلم عن طلبات المستخدم الحالي وحالة الدفع والتوصيل الخاصة بها.",
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
    ],
  },
];

async function runChatTurn({ message, history, systemInstruction, user }) {
  const formattedHistory = history
    .filter(
      (item) =>
        item && (item.role === "user" || item.role === "model") && item.text,
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      parts: [{ text: String(item.text) }],
    }));

  let lastError;
  let matchedProducts = [];
  let matchedOrders = null;

  for (const modelName of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        matchedProducts = [];
        matchedOrders = null;

        const chat = ai.chats.create({
          model: modelName,
          history: formattedHistory,
          config: {
            systemInstruction,
            tools: toolsDeclaration,
          },
        });

        let response = await chat.sendMessage({ message: message.trim() });
        const functionCalls = response.functionCalls || [];

        if (functionCalls.length > 0) {
          const toolResponseParts = [];

          for (const call of functionCalls) {
            if (call.name === "searchProducts") {
              const data = await searchProducts(call.args || {});
              matchedProducts = data;
              toolResponseParts.push({
                functionResponse: {
                  name: call.name,
                  response: { products: data },
                },
              });
            } else if (call.name === "getMyOrders") {
              if (!user) {
                matchedOrders = [];
                toolResponseParts.push({
                  functionResponse: {
                    name: call.name,
                    response: {
                      authenticated: false,
                      message: "المستخدم غير مسجل دخول حالياً.",
                    },
                  },
                });
              } else {
                const orders = await getMyOrders(user._id);
                matchedOrders = orders;
                toolResponseParts.push({
                  functionResponse: {
                    name: call.name,
                    response: { authenticated: true, orders },
                  },
                });
              }
            }
          }

          response = await chat.sendMessage({ message: toolResponseParts });
        }

        let reply = extractReplyText(response);

        // لو الموديل رجع نص فاضي بعد الـ tool، نركّب رد واضح من الداتا الفعلية
        if (!reply) {
          if (matchedOrders !== null) {
            reply = !user
              ? "من فضلك سجل الدخول أولاً حتى أتمكن من عرض حالة طلباتك."
              : formatOrdersFallback(matchedOrders);
          } else {
            reply = formatProductsFallback(matchedProducts);
          }
        }

        return {
          reply,
          products: matchedProducts,
        };
      } catch (err) {
        lastError = err;
        const status = err?.status || err?.code;

        if (status === 503 || status === 429) {
          if (attempt === 1) {
            await wait(1200);
            continue;
          }
          break;
        }
        if (status === 404) {
          break;
        }
        throw err;
      }
    }
  }

  throw lastError;
}

exports.sendMessage = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        status: "fail",
        message: "من فضلك اكتب رسالتك أولاً",
      });
    }

    const user = await getOptionalUser(req);

    const systemInstruction = `
أنت مساعد ذكي لمتجر إلكتروني.
- أجب باللغة العربية بأسلوب ودود، واضح، ومختصر.
- اعتمد دائماً على نتائج الأدوات (searchProducts / getMyOrders) ولا تخترع أسعاراً أو منتجات أو حالات طلبات غير موجودة.
- إذا سأل العميل عن المنتجات أو الأسعار أو التوافر، استخدم searchProducts.
- إذا سأل العميل عن حالة طلبه أو أوردراته، استخدم getMyOrders. إذا لم يكن مسجلاً دخولاً، اطلب منه تسجيل الدخول أولاً لمعرفة حالة طلباته.
- عند ذكر السعر، اذكر السعر بعد الخصم (priceAfterDiscount) إن وُجد، وإلا اذكر السعر الأساسي (price).
${user ? `المستخدم الحالي مسجل الدخول باسم: ${user.name}.` : "المستخدم الحالي غير مسجل دخول (زائر)."}
`.trim();

    const result = await runChatTurn({
      message,
      history,
      systemInstruction,
      user,
    });

    return res.status(200).json({
      status: "success",
      data: result,
    });
  } catch (err) {
    console.error("Chat Error:", err);
    return res.status(500).json({
      status: "error",
      message: "حدث خطأ أثناء التواصل مع المساعد الذكي",
      error: err.message,
    });
  }
};
