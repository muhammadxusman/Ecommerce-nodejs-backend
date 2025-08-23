const { Product, User } = require("../models");

// Build a public URL for saved file: http(s)://host/uploads/products/<filename>
function fileToUrl(req, filename) {
  return `${req.protocol}://${req.get("host")}/uploads/products/${filename}`;
}

// GET /api/products/my  (seller's products)
exports.myProducts = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    // only sellers see their items; admins can also view their own (if needed)
    const where = { sellerId: req.user.id };
    const products = await Product.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });
    return res.json(products);
  } catch (err) {
    console.error("myProducts error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/products/create (multipart/form-data)
exports.createProduct = async (req, res) => {
    console.log("---req.user--",req.user)
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    // Only seller (and approved) can create
    if (req.user.role !== "seller")
      return res.status(403).json({ message: "Only sellers can create products" });
    if (!req.user.isApproved)
      return res.status(403).json({ message: "Seller not approved yet" });

    const { title, category, price, stock, description } = req.body;

    // tiny validations
    if (!title?.trim()) return res.status(400).json({ message: "Title is required" });
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) return res.status(400).json({ message: "Invalid price" });
    const stockNum = parseInt(stock, 10);
    if (isNaN(stockNum) || stockNum < 0) return res.status(400).json({ message: "Invalid stock" });

    // images (optional but frontend expects at least one)
    const files = Array.isArray(req.files) ? req.files : [];
    const imageUrls = files.map((f) => fileToUrl(req, f.filename));

    if (imageUrls.length === 0) {
      return res.status(400).json({ message: "Please upload at least one image" });
    }

    const product = await Product.create({
      sellerId: req.user.id,
      title: title.trim(),
      category: (category || "").trim(),
      price: priceNum,
      stock: stockNum,
      description: (description || "").trim(),
      images: imageUrls,
      isActive: true,
    });

    return res.status(201).json({ message: "Product created", product });
  } catch (err) {
    console.error("createProduct error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/products/update  (body-only)
exports.updateProduct = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { id, title, category, price, stock, description, isActive } = req.body;
    if (!id) return res.status(400).json({ message: "id is required" });

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Only owner or admin can update
    const isOwner = product.sellerId === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    // apply only provided fields (simple & safe)
    if (typeof title !== "undefined") product.title = String(title).trim();
    if (typeof category !== "undefined") product.category = String(category).trim();
    if (typeof price !== "undefined") {
      const p = parseFloat(price);
      if (isNaN(p) || p < 0) return res.status(400).json({ message: "Invalid price" });
      product.price = p;
    }
    if (typeof stock !== "undefined") {
      const s = parseInt(stock, 10);
      if (isNaN(s) || s < 0) return res.status(400).json({ message: "Invalid stock" });
      product.stock = s;
    }
    if (typeof description !== "undefined") product.description = String(description).trim();
    if (typeof isActive !== "undefined") product.isActive = !!isActive;

    await product.save();

    return res.json({ message: "Product updated", product });
  } catch (err) {
    console.error("updateProduct error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST /api/products/delete  (body-only)
exports.deleteProduct = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { id } = req.body;
    if (!id) return res.status(400).json({ message: "id is required" });

    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ message: "Not found" });

    const isOwner = product.sellerId === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

    await product.destroy();
    return res.json({ message: "Product deleted" });
  } catch (err) {
    console.error("deleteProduct error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Public listing for buyers (optional)
exports.publicList = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { isActive: true },
      order: [["createdAt", "DESC"]],
      include: [{ model: User, as: "seller", attributes: ["id", "name"] }],
    });
    return res.json({ products });
  } catch (err) {
    console.error("publicList error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};



// GET /api/products/all  (public: fetch every product, newest first)
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [{ model: User, as: "seller", attributes: ["id", "name"] }],
    });
    return res.json({ products });
  } catch (err) {
    console.error("getAllProducts error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
