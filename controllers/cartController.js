const Cart = require('../models/cartModel');
const Product = require('../models/productModel');

// دالة مساعدة لحساب إجمالي سعر السلة بدقة وإعادة ضبط الخصم عند التعديل
const calcTotalCartPrice = (cart) => {
  let totalPrice = 0;
  cart.cartItems.forEach((item) => {
    totalPrice += item.quantity * item.price;
  });
  cart.totalCartPrice = totalPrice;
  cart.totalPriceAfterDiscount = undefined;
  return totalPrice;
};

// @desc    Add product to cart
// @route   POST /api/v1/cart
// @access  Protected/User
exports.addProductToCart = async (req, res) => {
  try {
    const { productId, color } = req.body;

    if (!productId) {
      return res.status(400).json({
        status: 'fail',
        message: 'Product ID is required',
      });
    }

    // 1) التأكد إن المنتج موجود فعلاً في الداتا بيز وجلب سعره الحقيقي من السيرفر (أمان: لا نثق في سعر جاي من الفرونت)
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        status: 'fail',
        message: 'Product not found',
      });
    }

    const productPrice = product.priceAfterDiscount
      ? product.priceAfterDiscount
      : product.price;

    // 2) البحث عن سلة المستخدم الحالي
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      // إنشاء سلة جديدة للمستخدم لو معندوش سلة
      cart = await Cart.create({
        user: req.user._id,
        cartItems: [{ product: productId, color, price: productPrice }],
      });
    } else {
      // لو السلة موجودة: نشوف هل نفس المنتج بنفس اللون موجود قبل كده؟
      const productIndex = cart.cartItems.findIndex(
        (item) =>
          item.product.toString() === productId &&
          (item.color || '') === (color || '')
      );

      if (productIndex > -1) {
        // المنتج موجود بنفس اللون -> نزود الكمية 1 ونحدث السعر لو اتغير
        cart.cartItems[productIndex].quantity += 1;
        cart.cartItems[productIndex].price = productPrice;
      } else {
        // منتج جديد أو لون مختلف -> نضيفه كعنصر جديد في السلة
        cart.cartItems.push({ product: productId, color, price: productPrice });
      }
    }

    // 3) حساب إجمالي السلة وحفظها
    calcTotalCartPrice(cart);
    await cart.save();

    res.status(200).json({
      status: 'success',
      message: 'Product added to cart successfully',
      numOfCartItems: cart.cartItems.length,
      data: cart,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// @desc    Get logged user cart
// @route   GET /api/v1/cart
// @access  Protected/User
exports.getLoggedUserCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'cartItems.product',
      select: 'title imageCover price ratingsAverage',
    });

    if (!cart) {
      return res.status(404).json({
        status: 'fail',
        message: 'There is no cart for this user',
      });
    }

    res.status(200).json({
      status: 'success',
      numOfCartItems: cart.cartItems.length,
      data: cart,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// @desc    Remove specific cart item
// @route   DELETE /api/v1/cart/:itemId
// @access  Protected/User
exports.removeSpecificCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      {
        $pull: { cartItems: { _id: req.params.itemId } },
      },
      { new: true }
    );

    if (!cart) {
      return res.status(404).json({
        status: 'fail',
        message: 'Cart not found for this user',
      });
    }

    calcTotalCartPrice(cart);
    await cart.save();

    res.status(200).json({
      status: 'success',
      numOfCartItems: cart.cartItems.length,
      data: cart,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// @desc    Clear logged user cart
// @route   DELETE /api/v1/cart
// @access  Protected/User
exports.clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id });

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

// @desc    Update specific cart item quantity
// @route   PUT /api/v1/cart/:itemId
// @access  Protected/User
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const { count } = req.body;

    // التحقق إن الكمية رقم صحيح وموجب (أكبر من أو يساوي 1)
    if (!Number.isInteger(count) || count < 1) {
      return res.status(400).json({
        status: 'fail',
        message: 'Quantity (count) must be an integer greater than or equal to 1',
      });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({
        status: 'fail',
        message: 'There is no cart for this user',
      });
    }

    const itemIndex = cart.cartItems.findIndex(
      (item) => item._id.toString() === req.params.itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        status: 'fail',
        message: `There is no item for this id: ${req.params.itemId}`,
      });
    }

    cart.cartItems[itemIndex].quantity = count;

    calcTotalCartPrice(cart);
    await cart.save();

    res.status(200).json({
      status: 'success',
      numOfCartItems: cart.cartItems.length,
      data: cart,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};