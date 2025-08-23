const router = require("express").Router()
const {GetAllUsers,updateSellerApproval } = require("../controllers/user.controller");
const { authGuard, requireRole } = require("../middleware/auth.middleware");

router.get("/get-all-users", GetAllUsers)
router.patch("/sellers/approval", authGuard, requireRole("admin"), updateSellerApproval);

module.exports = router