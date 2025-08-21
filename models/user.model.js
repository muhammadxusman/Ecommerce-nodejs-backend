const bcrypt = require("bcryptjs");

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define("User", {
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
      // never return this field to clients
      get() { return undefined; }
    },
    role: {
      type: DataTypes.ENUM("admin", "seller", "buyer"),
      defaultValue: "buyer",
      allowNull: false,
    },
    // Only sellers need approval to upload/sell. Buyers are auto-approved.
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  }, {
    tableName: "users",
  });

  // Hash password on create/update if changed
  User.addHook("beforeSave", async (user) => {
    if (user.changed("password")) {
      const salt = await bcrypt.genSalt(12);
      user.password = await bcrypt.hash(user.password, salt);
    }
    // auto-approve buyers by default
    if (user.changed("role") || user.isNewRecord) {
      if (user.role === "buyer") user.isApproved = true;
    }
  });

  // Instance method to compare passwords
  User.prototype.comparePassword = function (plain) {
    return bcrypt.compare(plain, this.getDataValue("password"));
  };

  // Strip sensitive fields when returning JSON
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  return User;
};
