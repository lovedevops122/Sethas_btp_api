import { Op } from "sequelize"
import Facture from "../models/Facture.js"
import FactureLine from "../models/FactureLine.js"
import Chantier from "../models/Chantier.js"
import Devis from "../models/Devis.js"
import PDFDocument from "pdfkit"
import fs from "fs"
import path from "path"

/* =====================================================
   CREATE FACTURE
===================================================== */
export const createFacture = async (req, res) => {
  try {
    const { lines = [], reference, ...factureData } = req.body

    // 🔒 Vérification devis accepté
    if (factureData.devisId) {
      const devis = await Devis.findByPk(factureData.devisId)
      if (!devis || devis.status !== "accepted") {
        return res.status(400).json({
          success: false,
          message: "Facture possible uniquement à partir d’un devis accepté",
        })
      }
    }

    // 🔥 référence générée dans le model (beforeValidate)
    const facture = await Facture.create(factureData)

    if (lines.length > 0) {
      await FactureLine.bulkCreate(
        lines.map((line, index) => ({
          ...line,
          factureId: facture.id,
          order: line.order ?? index,
        }))
      )
    }

    const createdFacture = await Facture.findByPk(facture.id, {
      include: [{ model: FactureLine, as: "lines" }],
    })

    res.status(201).json({
      success: true,
      message: "Facture créée avec succès",
      data: { facture: createdFacture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("CREATE FACTURE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur création facture",
      error: error.message,
    })
  }
}

/* =====================================================
   ADD FACTURE LINE (DRAFT ONLY)
===================================================== */
export const addFactureLine = async (req, res) => {
  try {
    const { id: factureId } = req.params
    const { description, quantity, unit, unitPrice, order } = req.body

    const facture = await Facture.findByPk(factureId)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    if (facture.status !== "draft") {
      return res.status(400).json({
        success: false,
        message:
          "Impossible d’ajouter une ligne sur une facture non brouillon",
      })
    }

    const line = await FactureLine.create({
      factureId,
      description,
      quantity,
      unit,
      unitPrice,
      order,
    })

    // 🔁 recalcul auto via hooks
    const updatedFacture = await Facture.findByPk(factureId, {
      include: [{ model: FactureLine, as: "lines" }],
    })

    res.status(201).json({
      success: true,
      message: "Ligne ajoutée à la facture",
      data: {
        line: line.get({ plain: true }),
        facture: updatedFacture.get({ plain: true }),
      },
    })
  } catch (error) {
    console.error("ADD FACTURE LINE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur ajout ligne facture",
      error: error.message,
    })
  }
}

/* =====================================================
   GET ALL FACTURES
===================================================== */
export const getAllFactures = async (req, res) => {
  try {
    const {
      status,
      type,
      chantierId,
      search,
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = req.query

    const where = {}

    if (status) where.status = status
    if (type) where.type = type
    if (chantierId) where.chantierId = chantierId

    if (search) {
      where[Op.or] = [
        { reference: { [Op.iLike]: `%${search}%` } },
        { title: { [Op.iLike]: `%${search}%` } },
        { clientName: { [Op.iLike]: `%${search}%` } },
      ]
    }

    const offset = (page - 1) * limit

    const { count, rows } = await Facture.findAndCountAll({
      where,
      include: [
        { model: Chantier, as: "chantier", attributes: ["id", "reference", "name"] },
        { model: Devis, as: "devis", attributes: ["id", "reference"] },
      ],
      limit: Number(limit),
      offset,
      order: [[sortBy, sortOrder]],
    })

    res.json({
      success: true,
      data: {
        factures: rows.map((f) => f.get({ plain: true })),
        pagination: {
          total: count,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(count / limit),
        },
      },
    })
  } catch (error) {
    console.error("GET FACTURES ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur récupération factures",
      error: error.message,
    })
  }
}

/* =====================================================
   GET FACTURE BY ID
===================================================== */
export const getFactureById = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id, {
      include: [
        {
          model: FactureLine,
          as: "lines",
          separate: true,
          order: [["order", "ASC"]],
        },
        { model: Chantier, as: "chantier" },
        { model: Devis, as: "devis" },
      ],
    })

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    res.json({
      success: true,
      data: { facture: facture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("GET FACTURE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur récupération facture",
      error: error.message,
    })
  }
}

/* =====================================================
   UPDATE FACTURE (DRAFT ONLY)
===================================================== */
export const updateFacture = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    if (facture.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Modification impossible (facture non brouillon)",
      })
    }

    // 🔒 Champs protégés
    const forbidden = ["amountPaid", "status", "totalTtc", "reference"]
    forbidden.forEach((f) => delete req.body[f])

    await facture.update(req.body)

    res.json({
      success: true,
      message: "Facture mise à jour",
      data: { facture: facture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("UPDATE FACTURE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur mise à jour facture",
      error: error.message,
    })
  }
}

/* =====================================================
   UPDATE FACTURE STATUS
===================================================== */
export const updateFactureStatus = async (req, res) => {
  try {
    const { status } = req.body
    const facture = await Facture.findByPk(req.params.id)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    const allowedStatus = [
      "draft",
      "sent",
      "partially_paid",
      "paid",
      "overdue",
      "cancelled",
    ]

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Statut invalide",
      })
    }

    if (facture.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Facture annulée non modifiable",
      })
    }

    await facture.update({ status })

    res.json({
      success: true,
      message: "Statut facture mis à jour",
      data: { facture: facture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("UPDATE FACTURE STATUS ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur mise à jour statut",
      error: error.message,
    })
  }
}

/* =====================================================
   CANCEL FACTURE
===================================================== */
export const cancelFacture = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    if (facture.status === "paid") {
      return res.status(400).json({
        success: false,
        message: "Impossible d’annuler une facture payée",
      })
    }

    await facture.update({ status: "cancelled" })

    res.json({
      success: true,
      message: "Facture annulée",
      data: { facture: facture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("CANCEL FACTURE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur annulation facture",
      error: error.message,
    })
  }
}

/* =====================================================
   RECORD PAYMENT
===================================================== */
export const recordPayment = async (req, res) => {
  try {
    const { amount, paymentMethod } = req.body
    const facture = await Facture.findByPk(req.params.id)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    if (["cancelled", "paid"].includes(facture.status)) {
      return res.status(400).json({
        success: false,
        message: "Paiement impossible sur cette facture",
      })
    }

    const remaining =
      Number(facture.totalTtc) - Number(facture.amountPaid)

    if (Number(amount) > remaining) {
      return res.status(400).json({
        success: false,
        message: "Montant supérieur au reste à payer",
      })
    }

    const newAmountPaid =
      Number(facture.amountPaid) + Number(amount)

    await facture.update({
      amountPaid: newAmountPaid,
      paymentMethod,
    })

    // 🔥 Impact chantier – FACTURE ENTRANTE
    if (facture.type === "incoming" && facture.chantierId) {
      await Chantier.increment("actualCost", {
        by: Number(amount),
        where: { id: facture.chantierId },
      })
    }

    res.json({
      success: true,
      message: "Paiement enregistré",
      data: { facture: facture.get({ plain: true }) },
    })
  } catch (error) {
    console.error("RECORD PAYMENT ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur paiement",
      error: error.message,
    })
  }
}

/* =====================================================
   GET FACTURES BY CHANTIER
===================================================== */
export const getFacturesByChantier = async (req, res) => {
  try {
    const { chantierId } = req.params

    const factures = await Facture.findAll({
      where: { chantierId },
      include: [
        { model: Chantier, as: "chantier", attributes: ["id", "reference", "name"] },
        { model: Devis, as: "devis", attributes: ["id", "reference"] },
      ],
      order: [["createdAt", "DESC"]],
    })

    res.json({
      success: true,
      data: { factures: factures.map((f) => f.get({ plain: true })) },
    })
  } catch (error) {
    console.error("GET FACTURES BY CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur récupération factures chantier",
      error: error.message,
    })
  }
}

/* =====================================================
   GET OVERDUE FACTURES
===================================================== */
export const getOverdueFactures = async (req, res) => {
  try {
    const today = new Date()

    const factures = await Facture.findAll({
      where: {
        dueDate: { [Op.lt]: today },
        status: { [Op.notIn]: ["paid", "cancelled"] },
      },
      include: [
        { model: Chantier, as: "chantier", attributes: ["id", "reference", "name"] },
      ],
      order: [["dueDate", "ASC"]],
    })

    res.json({
      success: true,
      data: { factures: factures.map((f) => f.get({ plain: true })) },
    })
  } catch (error) {
    console.error("OVERDUE FACTURES ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur factures en retard",
      error: error.message,
    })
  }
}

/* =====================================================
   GENERATE FACTURE RECEIPT (PDF)
===================================================== */
export const generateFactureReceipt = async (req, res) => {
  try {
    const facture = await Facture.findByPk(req.params.id)

    if (!facture) {
      return res.status(404).json({
        success: false,
        message: "Facture introuvable",
      })
    }

    if (Number(facture.amountPaid) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Aucun paiement enregistré pour cette facture",
      })
    }

    const total = Number(facture.totalTtc)
    const paid = Number(facture.amountPaid)
    const remaining = Math.max(total - paid, 0)

    /* =========================
       STATUT PAIEMENT (HUMAIN)
    ========================= */
    const statusLabel = {
      paid: "PAYÉE",
      partially_paid: "PAIEMENT PARTIEL",
      sent: "NON PAYÉE",
      overdue: "EN RETARD",
      cancelled: "ANNULÉE",
    }[facture.status] || facture.status.toUpperCase()

    /* =========================
       INIT PDF
    ========================= */
    const doc = new PDFDocument({ size: "A4", margin: 50 })

    res.setHeader("Content-Type", "application/pdf")
    res.setHeader(
      "Content-Disposition",
      `inline; filename=recu-${facture.reference}.pdf`
    )

    doc.pipe(res)

    /* =========================
       LOGO
    ========================= */
    const logoPath = path.resolve(
        process.cwd(),
        "..",
        "public",
        "logo-sethas.png"
      )

    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 40, { width: 120 })
    }

    /* =========================
       HEADER
    ========================= */
    doc
      .fontSize(20)
      .text("REÇU DE PAIEMENT", 200, 50)
      .moveDown(3)

    /* =========================
       INFOS FACTURE
    ========================= */
    doc
      .fontSize(11)
      .text(`Référence facture : ${facture.reference}`)
      .text(`Client : ${facture.clientName}`)
      .text(
        `Date du paiement : ${
          facture.paymentDate
            ? new Date(facture.paymentDate).toLocaleDateString("fr-FR")
            : new Date().toLocaleDateString("fr-FR")
        }`
      )
      .text(`Type de facture : ${facture.type}`)
      .moveDown()

    /* =========================
       MONTANTS
    ========================= */
    doc
      .fontSize(12)
      .text(`Montant total TTC : ${total} FCFA`)
      .text(`Montant payé : ${paid} FCFA`)
      .text(`Reste à payer : ${remaining} FCFA`)
      .moveDown()

    /* =========================
       STATUT & MODE DE PAIEMENT
    ========================= */
    doc
      .fontSize(12)
      .text(`État de paiement : ${statusLabel}`, {
        underline: true,
      })
      .moveDown(0.5)

    doc.text(
      `Mode de paiement : ${
        facture.paymentMethod ?? "Non précisé"
      }`
    )

    /* =========================
       FOOTER / SIGNATURE
    ========================= */
    doc.moveDown(5)

    doc
      .fontSize(10)
      .text("Signature / Cachet", { align: "right" })
      .moveDown(1)
      .text("SETHAS BTP", { align: "right" })

    doc.end()
  } catch (error) {
    console.error("RECEIPT ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur génération reçu",
      error: error.message,
    })
  }
}

/* =====================================================
   EXPORT
===================================================== */
export default {
  createFacture,
  addFactureLine,
  getAllFactures,
  getFactureById,
  updateFacture,
  updateFactureStatus,
  cancelFacture,
  recordPayment,
  getFacturesByChantier,
  getOverdueFactures,
  generateFactureReceipt,
}


