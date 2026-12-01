const User = require("../models/User");

// @desc    Add product to wishlist
// @route   POST /api/v1/wishlist
// @access  Protected/User
exports.addProductToWishlist = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $addToSet: { wishlist: req.body.productId },
      },
      { new: true },
    );

    res.status(200).json({
      status: "success",
      message: "Product added to wishlist successfully",
      data: {
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/v1/wishlist/:productId
// @access  Protected/User
exports.removeProductFromWishlist = async (req, res) => {
  try {
    const productId = req.params.productId || req.body.productId;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $pull: { wishlist: productId },
      },
      { new: true },
    );

    res.status(200).json({
      status: "success",
      message: "Product removed from wishlist successfully",
      data: {
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get logged user wishlist
// @route   GET /api/v1/wishlist
// @access  Protected/User
exports.getLoggedUserWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "wishlist",
      select: "title price imageCover category",
    });

    res.status(200).json({
      status: "success",
      results: user.wishlist.length,
      data: {
        wishlist: user.wishlist,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
