// config/db.js
const { Sequelize } = require("sequelize");
require("dotenv").config();

const DB_PASSWORD = process.env.DB_PASSWORD || process.env.DB_PASS || "";

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
  }
);

// Optional: quick connection check
(async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ DB connection established.");
  } catch (err) {
    console.error("❌ Unable to connect to the database:", err.message);
  }
})();

module.exports = sequelize;
