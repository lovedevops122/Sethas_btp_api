import { Op } from "sequelize"
import Chantier from "../models/Chantier.js"
import User from "../models/User.js"
import Devis from "../models/Devis.js"
import Facture from "../models/Facture.js"
import { nanoid } from "nanoid"

/* =====================================================
   CREATE CHANTIER
===================================================== */
export const createChantier = async (req, res) => {
  try {
    const chantier = await Chantier.create({
      ...req.body,

      // 🔑 Référence générée côté backend
      reference: `CH-${new Date().getFullYear()}-${nanoid(4).toUpperCase()}`,

      // 👷 Manager par défaut (peut être null si brouillon)
      managerId: req.body.managerId ?? req.user?.id ?? null,
    })

    res.status(201).json({
      success: true,
      message: "Chantier created successfully",
      data: { chantier: chantier.get({ plain: true }) },
    })
  } catch (error) {
    console.error("CREATE CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error creating chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   GET ALL CHANTIERS (pagination + search)
===================================================== */
export const getAllChantiers = async (req, res) => {
  try {
    const {
      status,
      search,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = req.query

    const where = {}

    if (status) {
      where.status = status
    }

    if (search) {
      where[Op.or] = [
        { reference: { [Op.iLike]: `%${search}%` } },
        { name: { [Op.iLike]: `%${search}%` } },
        { clientName: { [Op.iLike]: `%${search}%` } },
      ]
    }

    // 🔒 Sécurisation du tri
    const allowedSortFields = [
      "createdAt",
      "name",
      "status",
      "budget",
      "progress",
    ]
    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt"

    const offset = (Number(page) - 1) * Number(limit)

    const { count, rows } = await Chantier.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: "manager",
          attributes: ["id", "firstName", "lastName", "email"],
        },
      ],
      limit: Number(limit),
      offset,
      order: [[safeSortBy, sortOrder]],
    })

    res.json({
      success: true,
      data: {
        chantiers: rows.map((c) => c.get({ plain: true })),
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    })
  } catch (error) {
    console.error("GET ALL CHANTIERS ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching chantiers",
      error: error.message,
    })
  }
}

/* =====================================================
   GET CHANTIER BY ID
===================================================== */
export const getChantierById = async (req, res) => {
  try {
    const chantier = await Chantier.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "manager",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
        {
          model: Devis,
          as: "devis",
          separate: true,
          order: [["created_at", "DESC"]],
        },
        {
          model: Facture,
          as: "factures",
          separate: true,
          order: [["created_at", "DESC"]],
        },
      ],
    })

    if (!chantier) {
      return res.status(404).json({
        success: false,
        message: "Chantier not found",
      })
    }

    res.json({
      success: true,
      data: { chantier: chantier.get({ plain: true }) },
    })
  } catch (error) {
    console.error("GET CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   UPDATE CHANTIER
===================================================== */
export const updateChantier = async (req, res) => {
  try {
    const chantier = await Chantier.findByPk(req.params.id)

    if (!chantier) {
      return res.status(404).json({
        success: false,
        message: "Chantier not found",
      })
    }

    await chantier.update(req.body)

    res.json({
      success: true,
      message: "Chantier updated successfully",
      data: { chantier: chantier.get({ plain: true }) },
    })
  } catch (error) {
    console.error("UPDATE CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error updating chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   DELETE CHANTIER
===================================================== */
export const deleteChantier = async (req, res) => {
  try {
    const chantier = await Chantier.findByPk(req.params.id)

    if (!chantier) {
      return res.status(404).json({
        success: false,
        message: "Chantier not found",
      })
    }

    await chantier.destroy()

    res.json({
      success: true,
      message: "Chantier deleted successfully",
    })
  } catch (error) {
    console.error("DELETE CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error deleting chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   GET CHANTIER STATS (ANTI-500)
===================================================== */
export const getChantierStats = async (req, res) => {
  try {
    const chantier = await Chantier.findByPk(req.params.id, {
      include: [
        { model: Devis, as: "devis" },
        { model: Facture, as: "factures" },
      ],
    })

    if (!chantier) {
      return res.status(404).json({
        success: false,
        message: "Chantier not found",
      })
    }

    const devis = chantier.devis || []
    const factures = chantier.factures || []

    const totalDevis = devis.reduce(
      (sum, d) => sum + Number(d.total || 0),
      0
    )

    const totalFactures = factures.reduce(
      (sum, f) => sum + Number(f.total || 0),
      0
    )

    const totalPaid = factures.reduce(
      (sum, f) => sum + Number(f.amountPaid || 0),
      0
    )

    res.json({
      success: true,
      data: {
        stats: {
          budget: chantier.budget,
          actualCost: chantier.actualCost,
          progress: chantier.progress,
          totalDevis,
          totalFactures,
          totalPaid,
          totalUnpaid: totalFactures - totalPaid,
          devisCount: devis.length,
          facturesCount: factures.length,
        },
      },
    })
  } catch (error) {
    console.error("CHANTIER STATS ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching chantier stats",
      error: error.message,
    })
  }
}

/* =====================================================
   EXPORT
===================================================== */
export default {
  createChantier,
  getAllChantiers,
  getChantierById,
  updateChantier,
  deleteChantier,
  getChantierStats,
}
