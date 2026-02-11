import User from "../models/User.js"
import jwt from "jsonwebtoken"
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js"

/* =====================================================
   CONFIG COOKIES
===================================================== */
const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000 // 15 min
const REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 jours

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: false, // true en production HTTPS
  path: "/",
}

/* =====================================================
   LOGIN
===================================================== */
export const login = async (req, res) => {
  try {
    const email = req.body.email?.trim()
    const password = req.body.password?.trim()

    const user = await User.findOne({ where: { email } })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is inactive",
      })
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      })
    }

    // ✅ update ciblé (SAFE)
    await user.update({ lastLogin: new Date() })

    const accessToken = generateAccessToken(user.id)
    const refreshToken = generateRefreshToken(user.id)

    // 🍪 ACCESS TOKEN
    res.cookie("token", accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    })

    // 🍪 REFRESH TOKEN
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    })

    // 🍪 ROLE (UX uniquement)
    res.cookie("role", user.role, {
      sameSite: "lax",
      secure: false,
      maxAge: REFRESH_TOKEN_MAX_AGE,
      path: "/",
    })

    return res.json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
        },
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error during login",
      error: error.message,
    })
  }
}

/* =====================================================
   REFRESH TOKEN (COOKIE-BASED)
===================================================== */
export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      })
    }

    const decoded = verifyRefreshToken(refreshToken)

    const user = await User.findByPk(decoded.userId)
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or inactive",
      })
    }

    const newAccessToken = generateAccessToken(user.id)
    const newRefreshToken = generateRefreshToken(user.id)

    res.cookie("token", newAccessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    })

    res.cookie("refreshToken", newRefreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    })

    return res.json({
      success: true,
      message: "Token refreshed successfully",
    })
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid refresh token",
    })
  }
}

/* =====================================================
   GET PROFILE (/auth/me)
===================================================== */
export const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ["password"] },
    })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    return res.json({
      success: true,
      data: { user },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    })
  }
}

/* =====================================================
   UPDATE PROFILE
===================================================== */
export const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, address, dateOfBirth } = req.body

    const user = await User.findByPk(req.userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    await user.update({
      firstName,
      lastName,
      phone,
      address,
      dateOfBirth,
    })

    return res.json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    })
  }
}

/* =====================================================
   CHANGE PASSWORD
===================================================== */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findByPk(req.userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    const isPasswordValid = await user.comparePassword(currentPassword)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      })
    }

    user.password = newPassword
    user.mustChangePassword = false
    await user.save()

    return res.json({
      success: true,
      message: "Password changed successfully",
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message,
    })
  }
}

/* =====================================================
   LOGOUT
===================================================== */
export const logout = async (_req, res) => {
  res.clearCookie("token", { path: "/" })
  res.clearCookie("refreshToken", { path: "/" })
  res.clearCookie("role", { path: "/" })

  return res.json({
    success: true,
    message: "Logged out successfully",
  })
}

/* =====================================================
   EXPORTS
===================================================== */
export default {
  login,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  logout,
}

