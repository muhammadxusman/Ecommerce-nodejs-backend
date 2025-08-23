const router = require("express").Router();

// ✅ import actual functions
const { register, login, me } = require("../controllers/auth.controller");
const { registerRules, loginRules } = require("../validators/auth.validators");
const { authGuard } = require("../middleware/auth.middleware");

// ✅ Routes (no rate limiting here)
router.post("/register", registerRules, register);
router.post("/login",    loginRules,    login);
router.get("/me", authGuard, me);

module.exports = router;
