const sequlize = require("../config/db.js");
const {DataTypes} = require("sequelize");

const User = require("./user.model.js")()(sequlize, DataTypes);

module.exports = {
    User,
    sequelize: sequlize,
};
