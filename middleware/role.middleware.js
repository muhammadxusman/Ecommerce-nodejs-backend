// middleware/role.middleware.js

/**
 * Simple role guard. Usage:
 *   router.get('/admin-stuff', authGuard, requireRoles('admin'), handler)
 *   router.post('/seller-only', authGuard, requireRoles('seller'), handler)
 */
function requireRoles(...allowed) {
  return (req, res, next) => {
    // authGuard must have populated req.user
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }
    next();
  };
}

module.exports = { requireRoles };
