// models/index.js
const sequelize = require("../config/db");
const { Sequelize, DataTypes } = require("sequelize");

// 👈 Use the actual filenames you have on disk
const User = require("./user.model")(sequelize, DataTypes);
// If your product file is `product.js`, keep as below.
// If you named it `product.model.js`, change the line accordingly.
const Product = require("./product")(sequelize, DataTypes); 
// const Product = require("./product.model")(sequelize, DataTypes);

const db = {
  sequelize,   // Sequelize instance
  Sequelize,   // Sequelize class (handy for migrations/seeds)
  User,
  Product,
};

// Wire up associations
Object.values(db).forEach((model) => {
  if (model && typeof model.associate === "function") {
    model.associate(db);
  }
});

module.exports = db;
