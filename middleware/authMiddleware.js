const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    console.log("🔥 AUTH MIDDLEWARE RUNNING");
    console.log("AUTH HEADER:", !!req.headers.authorization);

    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log("✅ DECODED USER:", decoded);

        req.user = decoded;

        console.log("✅ REQ.USER SET:", req.user);

        next();

    } catch (error) {
        console.error("❌ JWT ERROR:", error.name, error.message);

        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = protect;