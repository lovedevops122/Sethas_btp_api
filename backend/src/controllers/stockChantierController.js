import { Op } from "sequelize"
import StockChantier from "../models/StockChantier.js"
import StockMovement from "../models/StockMovement.js"
import Article from "../models/Article.js"
import User from "../models/User.js"
import Chantier from "../models/Chantier.js"

/* =====================================================
   📦 GET STOCK PAR CHANTIER
===================================================== */
export const getStockByChantier = async (req, res) => {
  try {
    const { chantierId } = req.query

    if (!chantierId) {
      return res.status(400).json({
        success: false,
        message: "chantierId requis",
      })
    }

    const stocks = await StockChantier.findAll({
      where: { chantierId },
      include: [
        {
          model: Article,
          as: "article",
        },
      ],
      order: [["quantity", "ASC"]],
    })

    res.json({
      success: true,
      data: { stocks },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur récupération stock chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   ➖ CONSOMMATION STOCK (CHANTIER)
===================================================== */
export const consumeStock = async (req, res) => {
  try {
    const { stockChantierId, quantity, reason } = req.body

    const stock = await StockChantier.findByPk(stockChantierId)

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "Stock chantier introuvable",
      })
    }

    const qty = Number(quantity)

    if (qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantité invalide",
      })
    }

    if (stock.quantity < qty) {
      return res.status(400).json({
        success: false,
        message: "Stock insuffisant",
      })
    }

    const previousQuantity = Number(stock.quantity)
    const newQuantity = previousQuantity - qty

    await stock.update({ quantity: newQuantity })

    await StockMovement.create({
      stockChantierId: stock.id,
      userId: req.user.id,
      chantierId: stock.chantierId,
      type: "out",
      quantity: qty,
      previousQuantity,
      newQuantity,
      reason,
    })

    res.json({
      success: true,
      message: "Stock consommé",
      data: { stock },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur consommation stock",
      error: error.message,
    })
  }
}

/* =====================================================
   ↩️ RETOUR / AJUSTEMENT (SUPERVISOR / ADMIN)
===================================================== */
export const returnStock = async (req, res) => {
  try {
    const { stockChantierId, quantity, reason } = req.body

    const stock = await StockChantier.findByPk(stockChantierId)

    if (!stock) {
      return res.status(404).json({
        success: false,
        message: "Stock chantier introuvable",
      })
    }

    const qty = Number(quantity)
    const previousQuantity = Number(stock.quantity)
    const newQuantity = previousQuantity + qty

    await stock.update({ quantity: newQuantity })

    await StockMovement.create({
      stockChantierId: stock.id,
      userId: req.user.id,
      chantierId: stock.chantierId,
      type: "return",
      quantity: qty,
      previousQuantity,
      newQuantity,
      reason,
    })

    res.json({
      success: true,
      message: "Stock retourné",
      data: { stock },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur retour stock",
      error: error.message,
    })
  }
}

/* =====================================================
   📊 MOUVEMENTS STOCK (HISTORIQUE)
===================================================== */
export const getStockMovements = async (req, res) => {
  try {
    const { chantierId, articleId } = req.query

    const where = {}

    if (chantierId) where.chantierId = chantierId

    const movements = await StockMovement.findAll({
      where,
      include: [
        {
          model: StockChantier,
          as: "stockChantier",
          include: [{ model: Article, as: "article" }],
        },
        {
          model: User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 100,
    })

    res.json({
      success: true,
      data: { movements },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur mouvements stock",
      error: error.message,
    })
  }
}

export default {
  getStockByChantier,
  consumeStock,
  returnStock,
  getStockMovements,
}
