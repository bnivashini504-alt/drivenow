
require("dotenv").config();

const readline = require("readline");
const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

// Read password without displaying its characters.
function askPassword(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;

    if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
      reject(new Error("Please run this script in a terminal."));
      return;
    }

    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let password = "";

    function cleanup() {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write("\n");
    }

    function onData(key) {
      if (key === "\u0003") {
        cleanup();
        reject(new Error("Operation cancelled."));
        return;
      }

      if (key === "\r" || key === "\n") {
        cleanup();
        resolve(password);
        return;
      }

      if (key === "\u007f" || key === "\b") {
        password = password.slice(0, -1);
        return;
      }

      if (key >= " " && key.length === 1) {
        password += key;
      }
    }

    stdin.on("data", onData);
  });
}

async function createAdmin() {
  try {
    console.log("\n===== DriveNow Admin Creation =====\n");

    const fullName = (await ask("Admin full name: ")).trim();
    const email = (await ask("Admin email: ")).trim().toLowerCase();
    const phoneInput = (await ask("Admin phone (10 digits): ")).trim();

    rl.close();

    const phone = phoneInput || null;

    if (fullName.length < 3 || fullName.length > 120) {
      throw new Error("Name must contain 3 to 120 characters.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Enter a valid email address.");
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      throw new Error("Phone must contain exactly 10 digits.");
    }

    const password = await askPassword("Admin password: ");

    const passwordPattern =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!passwordPattern.test(password)) {
      throw new Error(
        "Password needs 8+ characters, uppercase, lowercase, number and special character."
      );
    }

    const existing = await pool.query(
      "SELECT id, role FROM users WHERE LOWER(email) = $1",
      [email]
    );

    if (existing.rows.length > 0) {
      throw new Error(
        "This email already exists. No new account was created."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'admin', TRUE)
       RETURNING id, full_name, email, phone, role, is_active`,
      [fullName, email, phone, passwordHash]
    );

    console.log("\nAdmin account created successfully!");
    console.table(result.rows);

  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);

    if (error.code === "23505") {
      console.error("Email or phone number is already registered.");
    }

  } finally {
    rl.close();
    await pool.end();
  }
}

createAdmin();
