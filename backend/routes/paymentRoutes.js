
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    simulatePayment
} = require("../controllers/paymentController");

// Simulated payment endpoint
router.post("/simulate", authMiddleware, simulatePayment);

console.log("Payment routes loaded successfully!");

module.exports = router;
