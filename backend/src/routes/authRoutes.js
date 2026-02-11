import express from "express"
import {
  login,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  logout,
} from "../controllers/authController.js"
import { authenticate } from "../middleware/auth.js"
import { validate } from "../middleware/validation.js"
import {
  loginValidator,
  changePasswordValidator,
} from "../validators/authValidators.js"

const router = express.Router()

/* ============================
   AUTHENTICATION
============================ */

// 🔐 Login (pose les cookies)
router.post("/login", login)

// 🔄 Refresh token (cookie-based → PAS de validator body)
router.post("/refresh", refreshToken)

// 👤 Get current user (standard moderne)
router.get("/me", authenticate, getProfile)

// ✏️ Update own profile
router.put("/me", authenticate, updateProfile)

// 🔑 Change password
router.post(
  "/change-password",
  authenticate,
  changePasswordValidator,
  validate,
  changePassword,
)

// 🚪 Logout (clear cookies)
router.post("/logout", logout)

export default router
