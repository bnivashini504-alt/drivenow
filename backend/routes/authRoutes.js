
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  adminLogin
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Customer registration
router.post("/register", register);

// Customer login
router.post("/login", login);

// Admin login
router.post("/admin/login", adminLogin);

// Get logged-in user
router.get("/me", authMiddleware, getMe);

module.exports = router;
