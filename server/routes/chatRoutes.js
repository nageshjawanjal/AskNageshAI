const express = require("express");

const chatController = require("../controllers/chatController");
const chatRateLimiter = require("../middleware/rateLimiter");
const {
  validateChatRequest,
} = require("../middleware/validation");

const router = express.Router();

router.post(
  "/chat",
  chatRateLimiter,
  validateChatRequest,
  chatController
);

module.exports = router;