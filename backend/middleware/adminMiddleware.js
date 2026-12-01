
function adminMiddleware(req, res, next) {
    // Check whether the user is logged in.
    if (!req.auth || !req.auth.userId) {
        return res.status(401).json({
            success: false,
            message: "Please log in to continue."
        });
    }

    // Only administrators can continue.
    if (req.auth.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Administrator access required."
        });
    }

    next();
}

module.exports = adminMiddleware;
