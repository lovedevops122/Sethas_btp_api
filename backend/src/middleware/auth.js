import jwt from "jsonwebtoken"
import { config } from "../config/env.js"
import User from "../models/User.js"

/* =====================================================
   AUTHENTICATE (COOKIE-BASED)
===================================================== */
export const authenticate = async (req, res, next) => {
  try {
    // 🍪 1. Lire le token depuis les cookies
    const token = req.cookies?.token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

    // 2. Vérifier le JWT
    const decoded = jwt.verify(token, config.jwt.secret)

    // 3. Charger l'utilisateur
    const user = await User.findByPk(decoded.userId || decoded.id, {
      attributes: [
        "id",
        "email",
        "role",
        "isActive",
        "mustChangePassword",
      ],
    })

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid or inactive account",
      })
    }

    // 🔒 Attacher le contexte utilisateur
    req.user = user
    req.userId = user.id

    next()
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      })
    }

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    })
  }
}

/* =====================================================
   AUTHORIZE (RBAC)
===================================================== */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      })
    }

    next()
  }
}

/* =====================================================
   OPTIONAL AUTH (PUBLIC ROUTES)
===================================================== */
export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.token

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret)

      const user = await User.findByPk(decoded.userId || decoded.id, {
        attributes: ["id", "email", "role", "isActive"],
      })

      if (user?.isActive) {
        req.user = user
        req.userId = user.id
      }
    }
  } catch {
    // Ignorer silencieusement
  }

  next()
}


