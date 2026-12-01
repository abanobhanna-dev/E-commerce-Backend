const Address = require("../models/addressModel");

// @desc    Add address to user addresses
// @route   POST /api/v1/addresses
// @access  Protected/User
exports.addAddress = async (req, res) => {
  try {
    // بنضيف آيدي اليوزر الحالي للبيانات الجاية من الـ body
    req.body.user = req.user._id;

    const address = await Address.create(req.body);

    res.status(200).json({
      status: "success",
      message: "Address added successfully",
      data: {
        address,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Add address to user addresses
// @route   POST /api/v1/addresses
// @access  Protected/User
exports.addAddress = async (req, res) => {
  try {
    req.body.user = req.user._id;
    const address = await Address.create(req.body);

    res.status(200).json({
      status: "success",
      message: "Address added successfully",
      data: { address },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Remove address from user addresses
// @route   DELETE /api/v1/addresses/:id
// @access  Protected/User
exports.removeAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res
        .status(404)
        .json({ status: "fail", message: "Address not found" });
    }

    res.status(200).json({
      status: "success",
      message: "Address removed successfully",
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get logged user addresses
// @route   GET /api/v1/addresses
// @access  Protected/User
exports.getLoggedUserAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user._id });

    res.status(200).json({
      status: "success",
      results: addresses.length,
      data: { addresses },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// @desc    Get specific address by id
// @route   GET /api/v1/addresses/:id
// @access  Protected/User
exports.getSpecificAddress = async (req, res) => {
  try {
    const address = await Address.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!address) {
      return res
        .status(404)
        .json({ status: "fail", message: "Address not found" });
    }

    res.status(200).json({
      status: "success",
      data: { address },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
