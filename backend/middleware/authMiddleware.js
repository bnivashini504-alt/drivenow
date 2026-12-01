const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Authentication configuration error."
    });
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue."
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.auth = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again."
    });
  }
}

module.exports = authMiddleware;