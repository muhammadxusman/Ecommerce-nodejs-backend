const jwt = require("jsonwebtoken");
const { User } = require("../models");

const authGuard = (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role, isApproved: payload.isApproved };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};

const requireSellerApproved = async (req, res, next) => {
  try {
    if (req.user.role !== "seller") return next();
    const seller = await User.findByPk(req.user.id);
    if (!seller || !seller.isApproved) {
      return res.status(403).json({ message: "Seller account not approved by admin yet" });
    }
    next();
  } catch {
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { authGuard, requireRole, requireSellerApproved };
