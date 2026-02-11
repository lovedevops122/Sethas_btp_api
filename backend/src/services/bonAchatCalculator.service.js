import BonAchatLine from "../models/BonAchatLine.js"

/**
 * Recalcule les totaux d’un Bon d’Achat
 */
export async function calculateBonAchat(bonAchat) {
  const lines = await BonAchatLine.findAll({
    where: { bonAchatId: bonAchat.id },
  })

  // ✅ total = quantity * unitPrice (déjà calculé par le hook)
  const totalHT = lines.reduce(
    (sum, line) => sum + Number(line.total || 0),
    0
  )

  const taxRate = Number(bonAchat.taxRate || 0)
  const taxAmount = (totalHT * taxRate) / 100
  const totalTTC = totalHT + taxAmount

  return {
    totalHT,
    taxAmount,
    totalTTC,
  }
}
