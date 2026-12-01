
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const carRoutes = require("./routes/carRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

// API routes
app.use("/api/cars", carRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

// Welcome route
app.get("/", (_req, res) => {
    res.json({
        message: "DriveNow API is running"
    });
});

// Backend health check
app.get("/api/health", (_req, res) => {
    res.json({
        success: true,
        message: "DriveNow backend is running"
    });
});

// PostgreSQL connection test
app.get("/api/health/db", async (_req, res) => {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time, current_database() AS database_name"
        );

        res.json({
            success: true,
            message: "PostgreSQL connected successfully",
            database: result.rows[0].database_name,
            time: result.rows[0].current_time
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Start server
app.listen(port, () => {
    console.log(`DriveNow API listening on port ${port}`);
});
