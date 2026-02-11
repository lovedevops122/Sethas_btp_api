import { body } from "express-validator"

export const registerValidator = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("firstName").trim().notEmpty().withMessage("First name is required"),
  body("lastName").trim().notEmpty().withMessage("Last name is required"),
  body("role").optional().isIn(["admin", "manager", "supervisor", "worker"]).withMessage("Invalid role"),
  body("phone").optional().isMobilePhone().withMessage("Invalid phone number"),
]

export const loginValidator = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
]


export const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
]

export default {
  registerValidator,
  loginValidator,
  changePasswordValidator,
}
