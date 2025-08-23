const { body } = require("express-validator");

exports.registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 80 }),
  body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 chars")
    .matches(/[a-z]/).withMessage("Password needs a lowercase letter")
    .matches(/[A-Z]/).withMessage("Password needs an uppercase letter")
    .matches(/[0-9]/).withMessage("Password needs a digit"),
  body("role").optional().isIn(["seller", "buyer"]).withMessage("Role must be seller or buyer"),
];

exports.loginRules = [
  body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];
