const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
    createBooking,
    getMyBookings,
    getBookingById,
    getAllBookings,
    updateBookingStatus
} = require("../controllers/bookingController");

// Temporary route test
router.get("/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Booking routes are working!"
    });
});

// Get all bookings - Admin only
router.get(
    "/admin/all",
    authMiddleware,
    adminMiddleware,
    getAllBookings
);

// Update booking status - Admin only
router.put(
    "/admin/:bookingId/status",
    authMiddleware,
    adminMiddleware,
    updateBookingStatus
);

// Get logged-in user's booking history
router.get("/", authMiddleware, getMyBookings);

// Get one booking's details
router.get("/:bookingId", authMiddleware, getBookingById);

// Create booking
router.post("/", authMiddleware, createBooking);

console.log("Booking routes loaded successfully!");

module.exports = router;