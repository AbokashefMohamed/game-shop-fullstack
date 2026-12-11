const jwt = require('jsonwebtoken');
const User = require('../models/User');
// Middleware to protect routes
module.exports.protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Check if the Authorization header exists and starts with Bearer
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Ingen token tillhandahölls." });
    }

    // Get the token from the Authorization header
    const token = authHeader.split(" ")[1];

    try {
        // Check the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json({ message: "Användaren hittades ej.." });
        }
        // Save the user data from the token
        req.user = decoded;
        // Go to the next step
        next();
    } catch (error) {
        return res.status(403).json({ message: "Ogiltig token." });
    }
};

// Middleware for admin users
module.exports.admin = (req, res, next) => {
    // Check that the user exists and is an admin
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        // If not, deny access
        return res.status(403).json({ message: "Adminåtkomst krävs." });
    }
};
