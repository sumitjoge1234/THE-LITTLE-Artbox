const jwt = require("jsonwebtoken");

function readToken(req) {
    const header = req.headers.authorization || "";
    return header.startsWith("Bearer ") ? header.slice(7) : null;
}

function verify(role) {
    return (req, res, next) => {
        const token = readToken(req);
        if (!token) {
            return res.status(401).json({ success: false, message: "Please login to continue" });
        }
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET);
            if (payload.role !== role) throw new Error("wrong role");
            req.auth = payload;
            next();
        } catch {
            res.status(401).json({ success: false, message: "Session expired. Please login again." });
        }
    };
}

exports.userAuth = verify("user");
exports.adminAuth = verify("admin");
