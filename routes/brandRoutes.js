const express = require("express");
const {
  getBrands,
  getBrand,
  createBrand,
} = require("../controllers/brandController");

const router = express.Router();

router.route("/").get(getBrands).post(createBrand);
router.route("/:id").get(getBrand);

module.exports = router;
