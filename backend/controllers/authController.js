const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// ===================================
// VALIDATION PATTERNS
// ===================================

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10}$/;

const passwordPattern =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;


// ===================================
// REGISTER VALIDATION
// ===================================

function validateRegister(data) {
  const errors = {};

  const fullName = String(data.full_name || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const phone = String(data.phone || "").trim();

  const password =
    typeof data.password === "string" ? data.password : "";

  const confirmPassword =
    typeof data.confirm_password === "string"
      ? data.confirm_password
      : "";

  if (fullName.length < 3 || fullName.length > 120) {
    errors.full_name =
      "Name must contain between 3 and 120 characters.";
  }

  if (!emailPattern.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!phonePattern.test(phone)) {
    errors.phone = "Enter a valid 10-digit phone number.";
  }

  if (!passwordPattern.test(password)) {
    errors.password =
      "Password must have 8+ characters, uppercase, lowercase, number and special character.";
  }

  if (password !== confirmPassword) {
    errors.confirm_password = "Passwords do not match.";
  }

  return {
    errors,
    fullName,
    email,
    phone,
    password
  };
}


// ===================================
// REGISTER CUSTOMER
// ===================================

exports.register = async (req, res) => {
  const {
    errors,
    fullName,
    email,
    phone,
    password
  } = validateRegister(req.body || {});

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Please correct the registration details.",
      errors
    });
  }

  try {
    // Check existing email or phone.
    const existing = await pool.query(
      `SELECT email, phone
       FROM users
       WHERE LOWER(email) = $1 OR phone = $2`,
      [email, phone]
    );

    const duplicateErrors = {};

    if (existing.rows.some(
      (user) => user.email.toLowerCase() === email
    )) {
      duplicateErrors.email =
        "This email is already registered.";
    }

    if (existing.rows.some(
      (user) => user.phone === phone
    )) {
      duplicateErrors.phone =
        "This phone number is already registered.";
    }

    if (Object.keys(duplicateErrors).length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account already exists with these details.",
        errors: duplicateErrors
      });
    }

    // Hash password before saving.
    const passwordHash = await bcrypt.hash(password, 12);

    // Save customer.
    const result = await pool.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'customer', TRUE)
       RETURNING id, full_name, email, phone, role, created_at`,
      [fullName, email, phone, passwordHash]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please log in.",
      user: result.rows[0]
    });

  } catch (error) {
    // Unique database indexes protect against simultaneous duplicates.
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered."
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again."
    });
  }
};


// ===================================
// LOGIN CUSTOMER
// ===================================

exports.login = async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();

  const password =
    typeof req.body?.password === "string"
      ? req.body.password
      : "";

  const errors = {};

  if (!emailPattern.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Please enter valid login details.",
      errors
    });
  }

  try {
    const result = await pool.query(
      `SELECT *
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [email]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Contact support."
      });
    }

    if (user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Please use the administrator login."
      });
    }

    // Compare entered password with the stored bcrypt hash.
    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    // Generate authentication token.
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    return res.json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again."
    });
  }
};


// ===================================
// GET LOGGED-IN CUSTOMER
// ===================================

exports.getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, phone, role
       FROM users
       WHERE id = $1 AND is_active = TRUE`,
      [req.auth.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Customer account is unavailable."
      });
    }

    return res.json({
      success: true,
      user: result.rows[0]
    });

  } catch (error) {
    console.error("Profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load customer details."
    });
  }
};




// ===================================
// ADMIN LOGIN
// ===================================

exports.adminLogin = async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();

  const password =
    typeof req.body?.password === "string"
      ? req.body.password
      : "";

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required."
    });
  }

  try {
    const result = await pool.query(
      `SELECT *
       FROM users
       WHERE LOWER(email) = $1
       AND role = 'admin'
       LIMIT 1`,
      [email]
    );

    const admin = result.rows[0];

    if (!admin || !admin.is_active) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials."
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      {
        userId: admin.id,
        role: admin.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    return res.json({
      success: true,
      message: "Admin login successful.",
      token,
      user: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role
      }
    });

  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin login failed."
    });
  }
};



module.exports.adminLogin = async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required."
    });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM users
       WHERE LOWER(email) = $1 AND role = 'admin'
       LIMIT 1`,
      [email]
    );

    const admin = result.rows[0];

    if (!admin || !admin.is_active) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials."
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const token = jwt.sign(
      { userId: admin.id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "Admin login successful.",
      token,
      user: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error("Admin login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin login failed."
    });
  }
};
