const express = require("express");

const rateLimit = require("../middleware/rateLimit");
const {
  signup,
  login,
} = require("../controllers/authController");

const router = express.Router();

router.use(rateLimit);
router.post("/signup", signup);

router.post("/login", login);

module.exports = router;