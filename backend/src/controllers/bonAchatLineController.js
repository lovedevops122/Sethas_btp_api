import BonAchat from "../models/BonAchat.js"
import BonAchatLine from "../models/BonAchatLine.js"
import { calculateBonAchat } from "../services/bonAchatCalculator.service.js"

/* =====================================================
   ADD LINE (DRAFT ONLY)
===================================================== */
export const addBonAchatLine = async (req, res) => {
  try {
    const { id: bonAchatId } = req.params
    const { designation, description, quantity, unit, unitPrice, order } = req.body

    const bonAchat = await BonAchat.findByPk(bonAchatId)

    if (!bonAchat) {
      return res.status(404).json({
        success: false,
        message: "Bon d’achat introuvable",
      })
    }

    if (bonAchat.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Modification interdite (bon non brouillon)",
      })
    }

    const line = await BonAchatLine.create({
      bonAchatId,
      designation: designation || description || "Ligne bon d’achat",
      quantity,
      unit,
      unitPrice,
      order,
    }) // total calculé par hook

    const totals = await calculateBonAchat(
      bonAchat.id,
      bonAchat.taxRate
    )

    await bonAchat.update(totals)

    res.status(201).json({
      success: true,
      message: "Ligne ajoutée",
      data: { line },
    })
  } catch (error) {
    console.error("ADD BON LINE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur ajout ligne",
    })
  }
}

/* =====================================================
   DELETE LINE (DRAFT ONLY)
===================================================== */
export const deleteBonAchatLine = async (req, res) => {
  try {
    const { lineId } = req.params

    const line = await BonAchatLine.findByPk(lineId)

    if (!line) {
      return res.status(404).json({
        success: false,
        message: "Ligne introuvable",
      })
    }

    const bonAchat = await BonAchat.findByPk(line.bonAchatId)

    if (!bonAchat || bonAchat.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Suppression interdite",
      })
    }

    await line.destroy()

    const totals = await calculateBonAchatTotals(
      bonAchat.id,
      bonAchat.taxRate
    )

    await bonAchat.update(totals)

    res.json({
      success: true,
      message: "Ligne supprimée",
    })
  } catch (error) {
    console.error("DELETE BON LINE ERROR:", error)
    res.status(500).json({
      success: false,
      message: "Erreur suppression",
    })
  }
}

