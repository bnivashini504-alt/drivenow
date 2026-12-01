
const pool = require("../config/db");
const crypto = require("crypto");

// CREATE NEW BOOKING
exports.createBooking = async (req, res) => {
    const client = await pool.connect();

    try {
        const userId = req.auth.userId;

        const {
            car_id,
            pickup_location_id,
            return_location_id,
            pickup_at,
            return_at
        } = req.body;

        // 1. Validate required fields
        if (
            !car_id ||
            !pickup_location_id ||
            !return_location_id ||
            !pickup_at ||
            !return_at
        ) {
            return res.status(400).json({
                success: false,
                message: "All booking fields are required."
            });
        }

        const carId = Number(car_id);
        const pickupLocationId = Number(pickup_location_id);
        const returnLocationId = Number(return_location_id);

        if (
            !Number.isSafeInteger(carId) || carId <= 0 ||
            !Number.isSafeInteger(pickupLocationId) || pickupLocationId <= 0 ||
            !Number.isSafeInteger(returnLocationId) || returnLocationId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid car or location ID."
            });
        }

        // 2. Validate dates
        const pickupDate = new Date(pickup_at);
        const returnDate = new Date(return_at);

        if (
            !Number.isFinite(pickupDate.getTime()) ||
            !Number.isFinite(returnDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pickup or return date."
            });
        }

        if (pickupDate <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Pickup date must be in the future."
            });
        }

        if (returnDate <= pickupDate) {
            return res.status(400).json({
                success: false,
                message: "Return date must be after pickup date."
            });
        }

        // 3. Calculate rental days
        const millisecondsPerDay = 24 * 60 * 60 * 1000;

        const totalDays = Math.ceil(
            (returnDate - pickupDate) / millisecondsPerDay
        );

        await client.query("BEGIN");

        // 4. Check car availability and lock car row
        const carResult = await client.query(
            `SELECT id, name, price_per_day, status
             FROM cars
             WHERE id = $1
             FOR UPDATE`,
            [carId]
        );

        if (carResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Car not found."
            });
        }

        const car = carResult.rows[0];

        if (car.status !== "available") {
            await client.query("ROLLBACK");

            return res.status(400).json({
                success: false,
                message: "This car is currently unavailable."
            });
        }

        // 5. Verify pickup and return locations
        const locationResult = await client.query(
            `SELECT id
             FROM locations
             WHERE id = ANY($1::bigint[])`,
            [[pickupLocationId, returnLocationId]]
        );

        const foundLocationIds = new Set(
            locationResult.rows.map(row => String(row.id))
        );

        if (
            !foundLocationIds.has(String(pickupLocationId)) ||
            !foundLocationIds.has(String(returnLocationId))
        ) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                success: false,
                message: "Invalid pickup or return location."
            });
        }

        // 6. Check overlapping bookings
        const conflictResult = await client.query(
            `SELECT id
             FROM bookings
             WHERE car_id = $1
             AND status <> 'cancelled'
             AND pickup_at < $3
             AND return_at > $2
             LIMIT 1`,
            [carId, pickupDate, returnDate]
        );

        if (conflictResult.rows.length > 0) {
            await client.query("ROLLBACK");

            return res.status(409).json({
                success: false,
                message: "This car is already booked for the selected dates."
            });
        }

        // 7. Calculate booking amount
        const pricePerDay = Number(car.price_per_day);

        if (!Number.isFinite(pricePerDay) || pricePerDay <= 0) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                success: false,
                message: "Invalid car rental price."
            });
        }

        const totalAmount = (
            pricePerDay * totalDays
        ).toFixed(2);

        // 8. Generate unique booking reference
        const bookingReference =
            "DN-" + crypto.randomBytes(8).toString("hex").toUpperCase();

        // 9. Save booking
        const bookingResult = await client.query(
            `INSERT INTO bookings (
                booking_reference,
                user_id,
                car_id,
                pickup_location_id,
                return_location_id,
                pickup_at,
                return_at,
                total_days,
                price_per_day,
                total_amount,
                status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')
            RETURNING *`,
            [
                bookingReference,
                userId,
                carId,
                pickupLocationId,
                returnLocationId,
                pickupDate,
                returnDate,
                totalDays,
                pricePerDay,
                totalAmount
            ]
        );

        await client.query("COMMIT");

        return res.status(201).json({
            success: true,
            message: "Booking created successfully.",
            booking: bookingResult.rows[0]
        });

    } catch (error) {

        await client.query("ROLLBACK");

        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create booking."
        });

    } finally {
        client.release();
    }
};


// GET ALL BOOKINGS FOR LOGGED-IN USER
exports.getMyBookings = async (req, res) => {
    try {
        const userId = req.auth.userId;

        const result = await pool.query(
    `SELECT
        b.*,
        c.name AS car_name,
        c.brand AS car_brand,
        c.category,
        c.seats,
        c.transmission,
        c.fuel_type,
        pl.location_name AS pickup_location,
rl.location_name AS return_location
     FROM bookings b
     LEFT JOIN cars c ON b.car_id = c.id
     LEFT JOIN locations pl ON b.pickup_location_id = pl.id
     LEFT JOIN locations rl ON b.return_location_id = rl.id
     WHERE b.user_id = $1
     ORDER BY b.pickup_at DESC`,
    [userId]
);

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            bookings: result.rows
        });

    } catch (error) {
        console.error("Get booking history error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load booking history."
        });
    }
};


// GET ONE BOOKING DETAIL
exports.getBookingById = async (req, res) => {
    try {
        const userId = req.auth.userId;
        const bookingId = req.params.bookingId;

        if (!/^\d+$/.test(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        const result = await pool.query(
            `SELECT
                b.*,
                c.name AS car_name,
                c.brand AS car_brand
             FROM bookings b
             LEFT JOIN cars c ON b.car_id = c.id
             WHERE b.id = $1
             AND b.user_id = $2`,
            [bookingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        return res.status(200).json({
            success: true,
            booking: result.rows[0]
        });

    } catch (error) {
        console.error("Get booking details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load booking details."
        });
    }
};


// ===================================
// UPDATE BOOKING STATUS - ADMIN ONLY
// ===================================

exports.updateBookingStatus = async (req, res) => {
    try {
        const bookingId = req.params.bookingId;
        const { status } = req.body;

        // 1. Validate booking ID
        if (!/^\d+$/.test(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        // 2. Validate status
        const allowedStatuses = [
            "pending",
            "confirmed",
            "completed",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status."
            });
        }

        // 3. Update booking status
        const result = await pool.query(
            `UPDATE bookings
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, bookingId]
        );

        // 4. Check whether booking exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        // 5. Send success response
        return res.status(200).json({
            success: true,
            message: "Booking status updated successfully.",
            booking: result.rows[0]
        });

    } catch (error) {
        console.error("Update booking status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update booking status."
        });
    }
};



// ===================================
// GET ALL BOOKINGS - ADMIN ONLY
// ===================================

exports.getAllBookings = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                b.*,
                u.full_name AS customer_name,
                u.email AS customer_email,
                u.phone AS customer_phone,
                c.name AS car_name,
                c.brand AS car_brand,
                pl.location_name AS pickup_location,
                rl.location_name AS return_location
             FROM bookings b
             LEFT JOIN users u ON b.user_id = u.id
             LEFT JOIN cars c ON b.car_id = c.id
             LEFT JOIN locations pl ON b.pickup_location_id = pl.id
             LEFT JOIN locations rl ON b.return_location_id = rl.id
             ORDER BY b.created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            bookings: result.rows
        });

    } catch (error) {
        console.error("Get all bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load all bookings."
        });
    }
};

