const Order = require("../models/orderModel");
const Cart = require("../models/cartModel");
const Product = require("../models/productModel");

// @desc    Create cash order from user's cart
// @route   POST /api/v1/orders/:cartId  OR  POST /api/v1/orders
// @access  Protected/User
exports.createCashOrder = async (req, res) => {
  try {
    // 1) جلب سلة المستخدم (إما بالـ cartId لو اتبعت أو عن طريق req.user._id)
    const cart = req.params.cartId
      ? await Cart.findById(req.params.cartId)
      : await Cart.findOne({ user: req.user._id });

    if (!cart || cart.cartItems.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "سلة التسوق فارغة أو غير موجودة",
      });
    }

    // 2) حساب السعر الإجمالي (مع مراعاة وجود سعر بعد الخصم إن وجد)
    const taxPrice = 0;
    const shippingPrice = 0;
    const itemsPrice =
      cart.totalPriceAfterDiscount && cart.totalPriceAfterDiscount > 0
        ? cart.totalPriceAfterDiscount
        : cart.totalCartPrice;

    const totalOrderPrice = itemsPrice + taxPrice + shippingPrice;

    // 3) إنشاء الأوردر كاش
    const order = await Order.create({
      user: req.user._id,
      cartItems: cart.cartItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
      })),
      shippingAddress: req.body.shippingAddress,
      taxPrice,
      shippingPrice,
      totalOrderPrice,
      paymentMethodType: "cash",
      isPaid: false,
      isDelivered: false,
    });

    // 4) خصم الكميات من مخزون المنتجات وتفريغ السلة بعد إنشاء الأوردر
    if (order) {
      const bulkOps = cart.cartItems.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { stock: -item.quantity } },
        },
      }));

      await Product.bulkWrite(bulkOps);
      await Cart.findOneAndDelete({ user: req.user._id });
    }

    res.status(201).json({
      status: "success",
      message: "تم إنشاء الطلب الكاش بنجاح",
      data: {
        order,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get orders for logged-in user
// @route   GET /api/v1/orders/my-orders  (or /api/v1/orders/user-orders)
// @access  Protected/User
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate({ path: "cartItems.product", select: "title imageCover price" })
      .sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: {
        orders,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get all orders
// @route   GET /api/v1/orders
// @access  Protected/Admin-User
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({ path: "user", select: "name email" })
      .populate({ path: "cartItems.product", select: "title imageCover price" })
      .sort("-createdAt");

    res.status(200).json({
      status: "success",
      results: orders.length,
      data: {
        orders,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Create checkout session for online payment
// @route   POST /api/v1/orders/checkout-session/:cartId  OR  POST /api/v1/orders/checkout-session
// @access  Protected/User
exports.checkoutSession = async (req, res) => {
  try {
    const cart = req.params.cartId
      ? await Cart.findById(req.params.cartId)
      : await Cart.findOne({ user: req.user._id });

    if (!cart || cart.cartItems.length === 0) {
      return res.status(404).json({
        status: "fail",
        message: "سلة التسوق فارغة أو غير موجودة",
      });
    }

    const orderPrice =
      cart.totalPriceAfterDiscount && cart.totalPriceAfterDiscount > 0
        ? cart.totalPriceAfterDiscount
        : cart.totalCartPrice;

    res.status(200).json({
      status: "success",
      message: "تم تجهيز جلسة الدفع الإلكتروني بنجاح",
      data: {
        cartId: cart._id,
        userId: req.user._id,
        amount: orderPrice,
        currency: "EGP",
        shippingAddress: req.body.shippingAddress || null,
        session: {
          id: `cs_test_${Date.now()}`,
          url: `${req.protocol}://${req.get("host")}/api/v1/orders/checkout-session/${cart._id}`,
          status: "open",
        },
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Update order paid status (Admin)
// @route   PUT /api/v1/orders/:id/pay
// @access  Protected/Admin
exports.updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        status: "fail",
        message: "الطلب غير موجود",
      });
    }

    order.isPaid = true;
    order.paidAt = Date.now();

    const updatedOrder = await order.save();

    res.status(200).json({
      status: "success",
      message: "تم تحديث حالة الدفع بنجاح",
      data: {
        order: updatedOrder,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Update order delivered status (Admin)
// @route   PUT /api/v1/orders/:id/deliver
// @access  Protected/Admin
exports.updateOrderToDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        status: "fail",
        message: "الطلب غير موجود",
      });
    }

    order.isDelivered = true;
    order.deliveredAt = Date.now();

    const updatedOrder = await order.save();

    res.status(200).json({
      status: "success",
      message: "تم تحديث حالة التوصيل بنجاح",
      data: {
        order: updatedOrder,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
