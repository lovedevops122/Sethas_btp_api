import { Op } from "sequelize"
import Presence from "../models/Presence.js"
import User from "../models/User.js"
import Chantier from "../models/Chantier.js"

export const checkIn = async (req, res) => {
  try {
    const { chantierId, notes } = req.body
    const today = new Date().toISOString().split("T")[0]

    const existingPresence = await Presence.findOne({
      where: {
        userId: req.userId,
        date: today,
      },
    })

    if (existingPresence) {
      return res.status(400).json({
        success: false,
        message: "Already checked in today",
      })
    }

    const checkInTime = new Date().toTimeString().split(" ")[0]

    const presence = await Presence.create({
      userId: req.userId,
      chantierId,
      date: today,
      checkIn: checkInTime,
      status: "present",
      notes,
    })

    const createdPresence = await Presence.findByPk(presence.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
      ],
    })

    res.status(201).json({
      success: true,
      message: "Checked in successfully",
      data: { presence: createdPresence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error checking in",
      error: error.message,
    })
  }
}

export const checkOut = async (req, res) => {
  try {
    const { notes } = req.body
    const today = new Date().toISOString().split("T")[0]

    const presence = await Presence.findOne({
      where: {
        userId: req.userId,
        date: today,
      },
    })

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "No check-in found for today",
      })
    }

    if (presence.checkOut) {
      return res.status(400).json({
        success: false,
        message: "Already checked out",
      })
    }

    const checkOutTime = new Date().toTimeString().split(" ")[0]
    const checkInDate = new Date(`2000-01-01T${presence.checkIn}`)
    const checkOutDate = new Date(`2000-01-01T${checkOutTime}`)
    const totalHours = (checkOutDate - checkInDate) / (1000 * 60 * 60)

    await presence.update({
      checkOut: checkOutTime,
      totalHours: totalHours.toFixed(2),
      notes: notes || presence.notes,
    })

    const updatedPresence = await Presence.findByPk(presence.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
      ],
    })

    res.json({
      success: true,
      message: "Checked out successfully",
      data: { presence: updatedPresence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error checking out",
      error: error.message,
    })
  }
}

export const createPresence = async (req, res) => {
  try {
    const presence = await Presence.create(req.body)

    const createdPresence = await Presence.findByPk(presence.id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
      ],
    })

    res.status(201).json({
      success: true,
      message: "Presence record created successfully",
      data: { presence: createdPresence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating presence record",
      error: error.message,
    })
  }
}

export const getAllPresences = async (req, res) => {
  try {
    const {
      userId,
      chantierId,
      status,
      startDate,
      endDate,
      isValidated,
      page = 1,
      limit = 50,
      sortBy = "date",
      sortOrder = "DESC",
    } = req.query

    const where = {}

    if (userId) {
      where.userId = userId
    }

    if (chantierId) {
      where.chantierId = chantierId
    }

    if (status) {
      where.status = status
    }

    if (isValidated !== undefined) {
      where.isValidated = isValidated === "true"
    }

    if (startDate || endDate) {
      where.date = {}
      if (startDate) {
        where.date[Op.gte] = startDate
      }
      if (endDate) {
        where.date[Op.lte] = endDate
      }
    }

    const offset = (page - 1) * limit

    const { count, rows } = await Presence.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName", "hourlyRate"],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
        {
          model: User,
          as: "validator",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
      limit: Number.parseInt(limit),
      offset,
      order: [[sortBy, sortOrder]],
    })

    res.json({
      success: true,
      data: {
        presences: rows,
        pagination: {
          total: count,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching presences",
      error: error.message,
    })
  }
}

export const getPresenceById = async (req, res) => {
  try {
    const { id } = req.params

    const presence = await Presence.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName", "hourlyRate"],
        },
        {
          model: Chantier,
          as: "chantier",
        },
        {
          model: User,
          as: "validator",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
    })

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      })
    }

    res.json({
      success: true,
      data: { presence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching presence record",
      error: error.message,
    })
  }
}

export const updatePresence = async (req, res) => {
  try {
    const { id } = req.params

    const presence = await Presence.findByPk(id)

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      })
    }

    await presence.update(req.body)

    const updatedPresence = await Presence.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
      ],
    })

    res.json({
      success: true,
      message: "Presence record updated successfully",
      data: { presence: updatedPresence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating presence record",
      error: error.message,
    })
  }
}

export const validatePresence = async (req, res) => {
  try {
    const { id } = req.params

    const presence = await Presence.findByPk(id)

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      })
    }

    await presence.update({
      isValidated: true,
      validatedBy: req.userId,
    })

    const updatedPresence = await Presence.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: User,
          as: "validator",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
    })

    res.json({
      success: true,
      message: "Presence validated successfully",
      data: { presence: updatedPresence },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error validating presence",
      error: error.message,
    })
  }
}

export const deletePresence = async (req, res) => {
  try {
    const { id } = req.params

    const presence = await Presence.findByPk(id)

    if (!presence) {
      return res.status(404).json({
        success: false,
        message: "Presence record not found",
      })
    }

    await presence.destroy()

    res.json({
      success: true,
      message: "Presence record deleted successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting presence record",
      error: error.message,
    })
  }
}

export const getUserPresences = async (req, res) => {
  try {
    const { startDate, endDate } = req.query

    const where = {
      userId: req.userId,
    }

    if (startDate || endDate) {
      where.date = {}
      if (startDate) {
        where.date[Op.gte] = startDate
      }
      if (endDate) {
        where.date[Op.lte] = endDate
      }
    }

    const presences = await Presence.findAll({
      where,
      include: [
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
      ],
      order: [["date", "DESC"]],
    })

    const totalHours = presences.reduce((sum, p) => sum + Number.parseFloat(p.totalHours || 0), 0)

    res.json({
      success: true,
      data: {
        presences,
        totalHours,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching user presences",
      error: error.message,
    })
  }
}

export default {
  checkIn,
  checkOut,
  createPresence,
  getAllPresences,
  getPresenceById,
  updatePresence,
  validatePresence,
  deletePresence,
  getUserPresences,
}
