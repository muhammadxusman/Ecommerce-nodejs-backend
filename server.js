// server.js
const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { sequelize, User } = require("./models");

dotenv.config();

const app = express();

// ---- Constants (edit if needed) ----
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const PORT = process.env.PORT || 5000;

// ---- Security + logging + parsing ----
// Allow images/files from this server to be embedded by the frontend (different port)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // <-- lets <img src="http://localhost:5000/uploads/..."> work
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "200kb" }));

// ---- CORS ----
app.use(
  cors({
    origin: [FRONTEND_ORIGIN],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false, // using JWT in Authorization header
  })
);

// ---- Static: serve /uploads with permissive headers ----
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders(res) {
      // Being explicit helps if any proxy/cdn strips headers
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  })
);

// ---- Rate limit only auth endpoints (anti brute-force) ----
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

// ---- Routes ----
app.use("/api/auth", authLimiter, require("./routes/auth.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/products", require("./routes/product.routes"));

app.get("/", (req, res) => {
  res.send("Ecommerce API is running...");
});

// ---- Bootstrap DB and seed admin ----
async function bootstrap() {
  await sequelize.sync({ alter: true });
  console.log("✅ Database synced");

  // Seed initial admin if missing
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const exists = await User.findOne({ where: { email: process.env.ADMIN_EMAIL } });
    if (!exists) {
      await User.create({
        name: process.env.ADMIN_NAME || "Admin",
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD, // hashed via model hook
        role: "admin",
        isApproved: true,
      });
      console.log("👑 Seeded initial admin:", process.env.ADMIN_EMAIL);
    }
  }
}

bootstrap()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ Bootstrap error:", err);
    process.exit(1);
  });
