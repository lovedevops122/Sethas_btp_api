import express from "express"
import {
  createUser,
  getAllUsers,
  updateUserStatus,
} from "../controllers/userController.js"
import { authenticate, authorize } from "../middleware/auth.js"
import { validate } from "../middleware/validation.js"
import { createUserValidator } from "../validators/userValidators.js"

const router = express.Router()

/* ============================
   SECURITY (ADMIN ONLY)
============================ */
router.use(authenticate)
router.use(authorize("admin"))

/* ============================
   ROUTES
============================ */

// Create user
router.post("/", createUserValidator, validate, createUser)

// Get all users
router.get("/", getAllUsers)

// Activate / Deactivate user
router.patch("/:id/status", updateUserStatus)

export default router

