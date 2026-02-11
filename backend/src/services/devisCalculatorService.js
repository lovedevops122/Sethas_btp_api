import DevisLine from "../models/DevisLine.js"

export async function calculateDevis(devis) {
  const lines = await DevisLine.findAll({
    where: { devisId: devis.id },
  })

  const subtotal = lines.reduce(
    (sum, line) => sum + Number(line.subtotal || 0),
    0
  )

  const base = subtotal - Number(devis.discount || 0)

  const contingencyAmount =
    (base * Number(devis.contingencyRate || 0)) / 100

  const marginAmount =
    (base * Number(devis.marginRate || 0)) / 100

  const taxAmount =
    ((base + contingencyAmount + marginAmount) *
      Number(devis.taxRate || 0)) /
    100

  const total =
    base + contingencyAmount + marginAmount + taxAmount

  return {
    subtotal,
    contingencyAmount,
    marginAmount,
    taxAmount,
    total,
  }
}
