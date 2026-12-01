
const { Pool } = require("pg");
require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: isProduction
        ? { rejectUnauthorized: false }
        : false
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error.message);
});

pool.connect((error, client, release) => {
    if (error) {
        console.error(
            "PostgreSQL connection failed:",
            error.message
        );
    } else {
        console.log("PostgreSQL connected successfully!");
        release();
    }
});

module.exports = pool;
