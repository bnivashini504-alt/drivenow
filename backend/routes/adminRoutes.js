
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Protect all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// Test admin access
router.get("/dashboard", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to DriveNow Admin Dashboard!",
        admin: {
            userId: req.auth.userId,
            role: req.auth.role
        }
    });
});

module.exports = router;
