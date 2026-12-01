const express = require("express");
const {
  addAddress,
  removeAddress,
  getLoggedUserAddresses,
  getSpecificAddress,
} = require("../controllers/addressController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect); // حماية كل راوتات العناوين

router.route("/").post(addAddress).get(getLoggedUserAddresses);

router.route("/:id").delete(removeAddress).get(getSpecificAddress);

module.exports = router;
