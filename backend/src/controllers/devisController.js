import Devis from "../models/Devis.js"
import DevisLine from "../models/DevisLine.js"
import Chantier from "../models/Chantier.js"
import { nanoid } from "nanoid"
import { calculateDevis } from "../services/devisCalculatorService.js"
import * as devisPdfService from "../services/devisPdf.service.js"



/* =====================================================
   CREATE DEVIS (MANAGER)
===================================================== */

export const createDevis = async (req, res) => {
  try {
    const { chantierId } = req.params
    const { title, description, clientName } = req.body

    // ✅ validations backend (OBLIGATOIRES)
    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Le titre du devis est obligatoire",
      })
    }

    if (!clientName) {
      return res.status(400).json({
        success: false,
        message: "Le nom du client est obligatoire",
      })
    }

    const devis = await Devis.create({
      chantierId,
      title,
      description,
      clientName,
      reference: `DV-${new Date().getFullYear()}-${nanoid(5).toUpperCase()}`,
      status: "draft",
    })

    res.status(201).json({
      success: true,
      data: { devis: devis.get({ plain: true }) },
    })
  } catch (error) {
    console.error("CREATE DEVIS ERROR:", error)

    res.status(500).json({
      success: false,
      message: "Erreur lors de la création du devis",
      error: error.message,
    })
  }
}


/* =====================================================
   ADD LINE (MANAGER – DRAFT ONLY)
===================================================== */
export const addDevisLine = async (req, res) => {
  try {
    const devis = await Devis.findByPk(req.params.devisId)

    if (!devis || devis.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft devis can be modified",
      })
    }

    const {
      quantity,
      unitPrice,
      contingencyRate = 0,
      contingencyAmount = 0,
      description,
      designation,
      ...rest
    } = req.body

    // 🔹 Sécurité description (OBLIGATOIRE)
    const safeDescription =
      description || designation || "Ligne de devis"

    // 🔹 Calculs
    const subtotal = Number(quantity) * Number(unitPrice)

    const total =
      subtotal +
      (contingencyAmount && contingencyAmount > 0
        ? Number(contingencyAmount)
        : (subtotal * Number(contingencyRate)) / 100)

    await DevisLine.create({
      ...rest,
      description: safeDescription, // ✅ JAMAIS NULL
      quantity,
      unitPrice,
      contingencyRate,
      contingencyAmount,
      subtotal,
      total,
      devisId: devis.id,
    })

    const totals = await calculateDevis(devis)
    await devis.update(totals)

    res.json({ success: true })
  } catch (error) {
    console.error("ADD DEVIS LINE ERROR:", error)
    res.status(500).json({ success: false, message: error.message })
  }
}



/* =====================================================
   DELETE LINE (DRAFT ONLY)
===================================================== */
export const deleteDevisLine = async (req, res) => {
  try {
    const line = await DevisLine.findByPk(req.params.id)

    if (!line) {
      return res.status(404).json({
        success: false,
        message: "Ligne introuvable",
      })
    }

    const devis = await Devis.findByPk(line.devisId)

    if (!devis || devis.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Devis non modifiable",
      })
    }

    // 🔹 Suppression de la ligne
    await line.destroy()

    // 🔹 Recalcul global du devis (OBJET devis)
    const totals = await calculateDevis(devis)
    await devis.update(totals)

    res.json({ success: true })
  } catch (error) {
    console.error("DELETE DEVIS LINE ERROR:", error)
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

/* =====================================================
  Generate Devis PDF
===================================================== */
export const generateDevisPdfController = async (req, res) => {
  try {
    const { id } = req.params

    const pdfBuffer =
      await devisPdfService.generateDevisPdf(id)

    res.setHeader("Content-Type", "application/pdf")
    res.setHeader(
      "Content-Disposition",
      `inline; filename=devis-${id}.pdf`
    )
    res.setHeader("Content-Length", pdfBuffer.length)

    return res.end(pdfBuffer)
  } catch (error) {
    console.error("PDF ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Erreur génération devis PDF",
    })
  }
}




/* =====================================================
   SUBMIT DEVIS (MANAGER)
===================================================== */
export const submitDevis = async (req, res) => {
  const devis = await Devis.findByPk(req.params.id)

  if (!devis || devis.status !== "draft") {
    return res.status(400).json({ success: false })
  }

  await devis.update({ status: "submitted" })
  res.json({ success: true })
}

/* =====================================================
   UPDATE DEVIS (ADMIN – SUBMITTED ONLY)
===================================================== */
export const updateDevis = async (req, res) => {
  const devis = await Devis.findByPk(req.params.id)

  if (!devis || devis.status !== "submitted") {
    return res.status(400).json({ success: false })
  }

  await devis.update(req.body)
  res.json({ success: true })
}

/* =====================================================
   ACCEPT DEVIS (ADMIN → CHANTIER IN_PROGRESS)
===================================================== */
export const acceptDevis = async (req, res) => {
  const devis = await Devis.findByPk(req.params.id)

  if (!devis || devis.status !== "submitted") {
    return res.status(400).json({ success: false })
  }

  await devis.update({
    status: "accepted",
    acceptedAt: new Date(),
  })

  await Chantier.update(
    { status: "in_progress" },
    { where: { id: devis.chantierId } }
  )

  res.json({ success: true })
}

/* =====================================================
   REJECT DEVIS (ADMIN)
===================================================== */
export const rejectDevis = async (req, res) => {
  const devis = await Devis.findByPk(req.params.id)

  if (!devis || devis.status !== "submitted") {
    return res.status(400).json({ success: false })
  }

  await devis.update({ status: "rejected" })
  res.json({ success: true })
}

/* =====================================================
   GET DEVIS BY ID
===================================================== */
export const getDevisById = async (req, res) => {
  const devis = await Devis.findByPk(req.params.id, {
    include: [{ model: DevisLine, as: "lines" }],
  })

  if (!devis) {
    return res.status(404).json({ success: false })
  }

  res.json({
    success: true,
    data: { devis: devis.get({ plain: true }) },
  })
}

/* =====================================================
   GET DEVIS BY CHANTIER
===================================================== */
export const getDevisByChantier = async (req, res) => {
  try {
    const { chantierId } = req.params

    const devis = await Devis.findAll({
      where: { chantierId },
      order: [["createdAt", "DESC"]],
    })

    res.json({
      success: true,
      data: { devis },
    })
  } catch (error) {
    console.error("GET DEVIS BY CHANTIER ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching devis",
    })
  }
}

/* =====================================================
   DELETE DEVIS (DRAFT ONLY)
===================================================== */
export const deleteDevis = async (req, res) => {
  try {
    const devis = await Devis.findByPk(req.params.id)

    if (!devis) {
      return res.status(404).json({
        success: false,
        message: "Devis not found",
      })
    }

    if (devis.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft devis can be deleted",
      })
    }

    await devis.destroy()

    res.json({ success: true })
  } catch (error) {
    console.error("DELETE DEVIS ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Error deleting devis",
    })
  }
}


