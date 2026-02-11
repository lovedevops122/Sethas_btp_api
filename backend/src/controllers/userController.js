import User from "../models/User.js"
import { generateTempPassword } from "../utils/password.js"

const ALLOWED_ROLES = ["admin", "supervisor", "manager", "worker"]

/* =====================================================
   CREATE USER (ADMIN ONLY)
===================================================== */
export const createUser = async (req, res) => {
  try {
    const {
      email,
      role,
      firstName,
      lastName,
      temporaryPassword,
    } = req.body

    // Validate role
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      })
    }

    // Unique email
    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      })
    }

    // ✅ PASSWORD ASCII SAFE
    const plainPassword =
      temporaryPassword || generateTempPassword(10)

    const user = await User.create({
      email,
      role,
      firstName,
      lastName,
      password: plainPassword, // 🔐 hashé par le model
      isActive: true,
      mustChangePassword: true,
    })

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        temporaryPassword: plainPassword, // ⚠️ À afficher UNE SEULE FOIS
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error creating user",
      error: error.message,
    })
  }
}

/* =====================================================
   GET ALL USERS (ADMIN)
===================================================== */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: [
        "id",
        "email",
        "firstName",
        "lastName",
        "role",
        "isActive",
        "createdAt",
      ],
      order: [["createdAt", "DESC"]],
    })

    return res.json({
      success: true,
      data: users,
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    })
  }
}

/* =====================================================
   ACTIVATE / DEACTIVATE USER (ADMIN)
===================================================== */
export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { isActive } = req.body

    const user = await User.findByPk(id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    user.isActive = Boolean(isActive)
    await user.save()

    return res.json({
      success: true,
      message: "User status updated",
      data: {
        id: user.id,
        isActive: user.isActive,
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error updating user status",
      error: error.message,
    })
  }
}
