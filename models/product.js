// models/product.js
module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define(
    "Product",
    {
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      // store image URLs as an array of strings
      images: {
        type: DataTypes.JSON, // e.g. ["http://.../uploads/products/abc.jpg", ...]
        allowNull: false,
        defaultValue: [],
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      // FK to Users table (seller)
      sellerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    { tableName: "products" }
  );

  Product.associate = (models) => {
    Product.belongsTo(models.User, {
      as: "seller",
      foreignKey: "sellerId",
      onDelete: "CASCADE",
    });
  };

  return Product;
};
