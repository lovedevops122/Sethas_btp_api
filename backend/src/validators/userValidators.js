import { body } from "express-validator"

export const createUserValidator = [
  body("email").isEmail(),
  body("role").isIn(["admin", "manager", "supervisor", "worker"]),
  body("firstName").optional().isString(),
  body("lastName").optional().isString(),
]
