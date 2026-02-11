import { Op } from "sequelize"
import BonAchat from "../models/BonAchat.js"
import BonAchatLine from "../models/BonAchatLine.js"
import Chantier from "../models/Chantier.js"
import User from "../models/User.js"
import { generateBonAchatPdf } from "../services/bonAchatPdf.service.js"

/* =====================================================
   CREATE BON ACHAT (DRAFT)
===================================================== */
export const createBonAchat = async (req, res) => {
  try {
    const {
      title,
      description,
      fournisseur,
      chantierId,
      amountEstimated,
    } = req.body

    if (!title || !fournisseur || !amountEstimated) {
      return res.status(400).json({
        success: false,
        message: "Champs obligatoires manquants",
      })
    }

    const bon = await BonAchat.create({
      title,
      description,
      fournisseur,
      chantierId,
      amountEstimated,
      createdBy: req.user.id,
      status: "draft",
    })

    res.status(201).json({
      success: true,
      message: "Bon d’achat créé",
      data: { bon },
    })
  } catch (error) {
    console.error("CREATE BON ACHAT ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur création bon d’achat",
    })
  }
}

/* =====================================================
   GET BON ACHAT BY ID
===================================================== */
export const getBonAchatById = async (req, res) => {
  try {
    const bon = await BonAchat.findByPk(req.params.id, {
      include: [
        {
          model: BonAchatLine,
          as: "lines",
          separate: true,
          order: [["order", "ASC"]],
        },
        {
          model: Chantier,
          as: "chantier",
          attributes: ["id", "reference", "name"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "firstName", "lastName"],
        },
      ],
    })

    if (!bon) {
      return res.status(404).json({
        success: false,
        message: "Bon d’achat introuvable",
      })
    }

    res.json({
      success: true,
      data: { bon: bon.get({ plain: true }) },
    })
  } catch (error) {
    console.error("GET BON ACHAT ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur récupération bon d’achat",
    })
  }
}

/* =====================================================
   GET ALL BON ACHATS (PAR CHANTIER)
===================================================== */
export const getAllBonAchats = async (req, res) => {
  try {
    const { chantierId } = req.query
    const where = {}

    if (chantierId) where.chantierId = chantierId

    const bons = await BonAchat.findAll({
      where,
      order: [["createdAt", "DESC"]],
    })

    res.json({
      success: true,
      data: {
        bons: bons.map((b) => b.get({ plain: true })),
      },
    })
  } catch (error) {
    console.error("GET BON ACHATS ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur récupération bons d’achat",
    })
  }
}

/* =====================================================
   SUBMIT BON ACHAT
===================================================== */
export const submitBonAchat = async (req, res) => {
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (bon.status !== "draft")
    return res.status(400).json({ message: "Bon non brouillon" })

  await bon.update({ status: "submitted" })

  res.json({ success: true, data: { bon } })
}

/* =====================================================
   VALIDATE BY SUPERVISOR
===================================================== */
export const validateBySupervisor = async (req, res) => {
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (bon.status !== "submitted")
    return res.status(400).json({ message: "Bon non soumis" })

  await bon.update({
    status: "validated_supervisor",
    validatedBySupervisor: req.user.id,
  })

  res.json({ success: true, data: { bon } })
}

/* =====================================================
   VALIDATE BY ADMIN
===================================================== */
export const validateByAdmin = async (req, res) => {
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (bon.status !== "validated_supervisor")
    return res.status(400).json({ message: "Validation superviseur requise" })

  await bon.update({
    status: "validated_admin",
    validatedByAdmin: req.user.id,
  })

  res.json({ success: true, data: { bon } })
}

/* =====================================================
   PAY BON ACHAT
===================================================== */
export const payBonAchat = async (req, res) => {
  const { amount } = req.body
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (bon.status !== "validated_admin")
    return res.status(400).json({ message: "Bon non validé admin" })

  if (Number(amount) !== Number(bon.amountEstimated)) {
    return res.status(400).json({
      message: "Le montant payé doit être égal au montant estimé",
    })
  }

  await bon.update({
    status: "paid",
    amountPaid: amount,
  })

  await Chantier.increment("actualCost", {
    by: Number(amount),
    where: { id: bon.chantierId },
  })

  res.json({ success: true, data: { bon } })
}

/* =====================================================
   DELIVER BON ACHAT
===================================================== */
export const deliverBonAchat = async (req, res) => {
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (bon.status !== "paid")
    return res.status(400).json({ message: "Bon non payé" })

  await bon.update({ status: "delivered" })

  res.json({ success: true, data: { bon } })
}

/* =====================================================
   CANCEL BON ACHAT
===================================================== */
export const cancelBonAchat = async (req, res) => {
  const bon = await BonAchat.findByPk(req.params.id)

  if (!bon) return res.status(404).json({ message: "Bon introuvable" })
  if (["paid", "delivered"].includes(bon.status))
    return res.status(400).json({ message: "Bon non annulable" })

  await bon.update({ status: "cancelled" })

  res.json({ success: true, data: { bon } })
}

export const generateBonAchatPdfController = async (req, res) => {
  try {
    console.log("PDF USER:", req.user?.id) // DEBUG TEMPORAIRE

    const { id } = req.params
    const pdfBuffer = await generateBonAchatPdf(id)

    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename=bon-achat-${id}.pdf`,
      "Content-Length": pdfBuffer.length,
    })

    res.end(pdfBuffer)
  } catch (error) {
    console.error("BA PDF ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur génération PDF Bon d’Achat",
    })
  }
}

