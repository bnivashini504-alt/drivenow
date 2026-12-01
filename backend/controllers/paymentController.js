
const pool = require("../config/db");
console.log("PAYMENT CONTROLLER VERSION: SUCCESSFUL STATUS");
const crypto = require("crypto");

// SIMULATED PAYMENT
exports.simulatePayment = async (req, res) => {
    let client;
    let transactionStarted = false;

    try {
        const userId = req.auth.userId;
        const { booking_id, payment_method } = req.body;

        // 1. Validate input
        const bookingId = Number(booking_id);

        if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid booking ID is required."
            });
        }

        const allowedMethods = ["UPI", "CARD", "NET_BANKING"];

        if (!allowedMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: "Select a valid payment method."
            });
        }

        client = await pool.connect();

        // 2. Start database transaction
        await client.query("BEGIN");
        transactionStarted = true;

        // 3. Find and lock the user's booking
        const bookingResult = await client.query(
            `SELECT *
             FROM bookings
             WHERE id = $1 AND user_id = $2
             FOR UPDATE`,
            [bookingId, userId]
        );

        if (bookingResult.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        const booking = bookingResult.rows[0];

        // 4. Check booking status
        if (booking.status !== "pending") {
            await client.query("ROLLBACK");
            transactionStarted = false;

            return res.status(400).json({
                success: false,
                message: "This booking is not awaiting payment."
            });
        }

        const amount = Number(booking.total_amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Invalid booking amount.");
        }

        // 5. Generate demo payment references
        const paymentReference =
            "PAY-" + crypto.randomBytes(8).toString("hex").toUpperCase();

        const demoOrderId =
            "DEMO-ORDER-" + crypto.randomBytes(6).toString("hex").toUpperCase();

        const demoPaymentId =
            "DEMO-PAY-" + crypto.randomBytes(6).toString("hex").toUpperCase();

        // 6. Save simulated payment
        const paymentResult = await client.query(
            `INSERT INTO payments (
                booking_id,
                user_id,
                payment_reference,
                gateway_order_id,
                gateway_payment_id,
                payment_method,
                amount,
                currency,
                status,
                paid_at
            )
VALUES ($1, $2, $3, $4, $5, $6, $7, 'INR', 'successful', NOW())
            RETURNING *`,
            [
                bookingId,
                userId,
                paymentReference,
                demoOrderId,
                demoPaymentId,
                payment_method,
                amount
            ]
        );

        // 7. Confirm booking only after payment record is saved
        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'confirmed',
                 updated_at = NOW()
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [bookingId, userId]
        );

        // 8. Commit both database changes
        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            simulated: true,
            message: "Simulated payment successful. Booking confirmed.",
            booking: updatedBooking.rows[0],
            payment: paymentResult.rows[0]
        });

    } catch (error) {
        if (client && transactionStarted) {
            await client.query("ROLLBACK").catch(() => {});
        }

        console.error("Simulated payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process simulated payment."
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};
