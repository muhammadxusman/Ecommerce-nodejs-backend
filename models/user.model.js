// models/user.model.js
const bcrypt = require("bcryptjs");

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: { msg: "Name is required" } },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: { msg: "Email already in use" },
        validate: { isEmail: { msg: "Invalid email address" } },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM("admin", "seller", "buyer"),
        allowNull: false,
        defaultValue: "buyer",
      },
      isApproved: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: "users",
      defaultScope: {
        // Hide password from all queries by default
        attributes: { exclude: ["password"] },
      },
    scopes: {
  withPassword: { attributes: { include: ["password"] } },
},

    }
  );

  // Hash password on create/update if changed
  User.addHook("beforeSave", async (user) => {
    if (user.changed("password")) {
      const salt = await bcrypt.genSalt(12);
      const plain = user.getDataValue("password"); // raw value
      const hash = await bcrypt.hash(plain, salt);
      user.setDataValue("password", hash);
    }
    // Auto-approve buyers
    if ((user.isNewRecord || user.changed("role")) && user.role === "buyer") {
      user.isApproved = true;
    }
  });

  // Instance method to compare passwords
  User.prototype.comparePassword = function (plain) {
    const hashed = this.getDataValue("password");
    return bcrypt.compare(plain, hashed);
  };

  // Hide password if toJSON is called from a scoped model with password included
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  return User;
};
