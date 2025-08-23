// controllers/user.controller.js
const { Op } = require("sequelize");
const { sequelize, User } = require("../models");

exports.GetAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            where: { role: { [Op.ne]: "admin" } }, // exclude admins
            attributes: { exclude: ["password"] },
        });

        // Separate into buyers and sellers
        const buyers = users.filter((u) => u.role === "buyer");
        const sellers = users.filter((u) => u.role === "seller");

        return res.status(200).json({
            buyers,
            sellers,
        });
    } catch (error) {
        console.error("Fetching user error:", error);
        return res.status(500).json({ message: "Server Error" });
    }
};


// Approve/Disapprove seller
exports.updateSellerApproval = async (req, res) => {
  try {
    const { id, isApproved } = req.body;

    if (!id || typeof isApproved === "undefined") {
      return res.status(400).json({ message: "id and isApproved are required" });
    }

    // Check if user exists & is a seller
    const seller = await User.findOne({ where: { id, role: "seller" } });
    if (!seller) {
      return res.status(404).json({ message: "Seller not found" });
    }

    // Update approval status
    seller.isApproved = isApproved;
    await seller.save();

    return res.status(200).json({
      message: `Seller ${isApproved ? "approved" : "disapproved"} successfully`,
      seller,
    });
  } catch (error) {
    console.error("Update seller approval error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};