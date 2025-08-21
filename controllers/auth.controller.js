const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const { User } = require("../models");

const signToken = (user) =>
  jwt.sign(
    { id: user.id, role: user.role },             // minimal payload
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

/**
 * POST /api/auth/register
 * Body: { name, email, password, role: 'seller'|'buyer' }
 * - blocks 'admin' self-signup
 */
exports.register = async (req, res) => {
  try {
    // validate inputs
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }
    const { name, email, password, role } = req.body;

    if (role === "admin") {
      return res.status(403).json({ message: "Admin signup is not allowed" });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password, role });
    // buyers are auto-approved; sellers must wait for admin approval
    const token = signToken(user);

    res.status(201).json({
      message: "Registered successfully",
      user,
      token,
      note:
        user.role === "seller"
          ? "Seller accounts require admin approval before uploading products."
          : undefined,
    });

  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
exports.login = async (req, res) => {
  try {
    // validate inputs
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const user = await User.scope(null).findOne({ where: { email } }); // scope(null) to access password getter


    if (!email || !email.trim()) {
        return res.status(400).json({ message: "All fields are required" });

    }

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // We must load the raw password hash via getDataValue
    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot log in via this endpoint" });
    }


    const token = signToken(user);
    res.json({
      message: "Logged in",
      user,
      token,
      note:
        user.role === "seller" && !user.isApproved
          ? "Seller not approved yet. You can log in but cannot upload products until approved."
          : undefined,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * GET /api/auth/me
 * Auth required
 */
exports.me = async (req, res) => {
  try {
    const me = await User.findByPk(req.user.id);
    res.json({ user: me });
  } catch (err) {
    console.error("Me error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
