const router = require("express").Router();
const { authGuard } = require("../middleware/auth.middleware");
const { requireRoles } = require("../middleware/role.middleware");
const { upload } = require("../middleware/upload.middleware");

const {
  myProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  publicList,
  getAllProducts,
} = require("../controllers/products.controller");

// Public catalog
router.get("/public", publicList);

// Seller: list my products
router.get("/my", authGuard, requireRoles("seller", "admin"), myProducts);

// Seller: create with one/multiple images (multipart)
// field name must match frontend: <input name="images" multiple />
router.post(
  "/create",
  authGuard,
  requireRoles("seller"),
  upload.array("images", 6),
  createProduct
);

// Update (body-only), owner or admin
router.patch("/update", authGuard, requireRoles("seller", "admin"), updateProduct);

// Delete (body-only), owner or admin
router.post("/delete", authGuard, requireRoles("seller", "admin"), deleteProduct);


router.get("/all-products", getAllProducts);

module.exports = router;
