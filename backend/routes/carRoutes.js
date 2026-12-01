const express = require("express");
const router = express.Router();
console.log("DriveNow car routes loaded successfully!");
const pool = require("../config/db");

router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM cars ORDER BY id DESC"
        );

        res.json({
            success: true,
            count: result.rows.length,
            cars: result.rows
        });

    } catch (error) {
        console.error("Get cars error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve cars"
        });
    }
});

router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "DriveNow Cars API route is working!"
    });
});


// Add a new car
router.post("/", async (req, res) => {
    try {
         console.log("Received car data:", req.body);

        const {
            name,
            brand,
            model_year,
            category,
            fuel_type,
            transmission,
            seats,
            registration_number,
            price_per_day,
            location_id,
            image_url,
            description
        } = req.body;

        // Check required fields
        if (
            !name || !brand || !category ||
            !fuel_type || !transmission ||
            !seats || !registration_number ||
            price_per_day === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required car details"
            });
        }

        const result = await pool.query(
            `INSERT INTO cars (
                name,
                brand,
                model_year,
                category,
                fuel_type,
                transmission,
                seats,
                registration_number,
                price_per_day,
                location_id,
                image_url,
                description
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *`,
            [
                name,
                brand,
                model_year || null,
                category,
                fuel_type,
                transmission,
                seats,
                registration_number,
                price_per_day,
                location_id || null,
                image_url || null,
                description || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Car added successfully",
            car: result.rows[0]
        });

    } catch (error) {
        console.error("Add car error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add car"
        });
    }
});



router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            brand,
            model_year,
            category,
            fuel_type,
            transmission,
            seats,
            registration_number,
            price_per_day
        } = req.body;

        if (
            !name || !brand || !category ||
            !fuel_type || !transmission ||
            !seats || !registration_number ||
            price_per_day === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required vehicle details"
            });
        }

        const result = await pool.query(
            `UPDATE cars
             SET name = $1,
                 brand = $2,
                 model_year = $3,
                 category = $4,
                 fuel_type = $5,
                 transmission = $6,
                 seats = $7,
                 registration_number = $8,
                 price_per_day = $9
             WHERE id = $10
             RETURNING *`,
            [
                name,
                brand,
                model_year || null,
                category,
                fuel_type,
                transmission,
                seats,
                registration_number,
                price_per_day,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        res.json({
            success: true,
            message: "Vehicle updated successfully",
            car: result.rows[0]
        });

    } catch (error) {
        console.error("Update vehicle error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update vehicle"
        });
    }
});


// Delete an existing vehicle
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM cars WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        res.json({
            success: true,
            message: "Vehicle deleted successfully",
            car: result.rows[0]
        });

    } catch (error) {
        console.error("Delete vehicle error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete vehicle. It may be linked to existing bookings."
        });
    }
});


module.exports = router;