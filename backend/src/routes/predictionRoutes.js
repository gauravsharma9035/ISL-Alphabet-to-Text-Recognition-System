const express = require("express");

const authenticate = require("../middleware/authenticate");
const {
  predictSign,
  editText,
  resetSession,
} = require("../controllers/predictionController");

const router = express.Router();

router.use(authenticate);
router.post("/", predictSign);
router.post("/edit-text", editText);
router.post("/reset", resetSession);

module.exports = router;