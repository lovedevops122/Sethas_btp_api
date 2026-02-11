import PDFDocument from "pdfkit"
import path from "path"
import fs from "fs"
import { Devis, DevisLine, Chantier } from "../models/index.js"

function getStatusInfo(status) {
  return status === "accepted"
    ? { label: "DEVIS ACCEPTÉ", color: "#27ae60" }
    : { label: "DEVIS BROUILLON", color: "#f39c12" }
}

export async function generateDevisPdf(devisId) {
  const devis = await Devis.findByPk(devisId, {
    include: [
      { model: DevisLine, as: "lines" },
      { model: Chantier, as: "chantier" },
    ],
  })

  if (!devis) throw new Error("Devis introuvable")

  const logoPath = path.resolve(
    process.cwd(),
    "..",
    "public",
    "logo-sethas.png"
  )

  if (!fs.existsSync(logoPath)) {
    throw new Error("Logo SETHAS introuvable")
  }

  const doc = new PDFDocument({ margin: 40, size: "A4" })
  const statusInfo = getStatusInfo(devis.status)

  /* ===== HEADER ===== */
  doc.image(logoPath, 40, 30, { width: 120 })
  doc.fontSize(20).text("DEVIS", 200, 40, { align: "right" })

  doc
    .fontSize(10)
    .text(`Référence : ${devis.reference}`, 200, 65, { align: "right" })
    .text(
      `Date : ${new Date(devis.createdAt).toLocaleDateString()}`,
      200,
      80,
      { align: "right" }
    )

  doc
    .fillColor(statusInfo.color)
    .fontSize(11)
    .text(statusInfo.label, 200, 100, { align: "right" })

  doc.fillColor("#000").moveDown(4)

  /* ===== CLIENT ===== */
  doc.fontSize(11)
  doc.text(`Client : ${devis.clientName}`)
  doc.text(`Chantier : ${devis.chantier?.name || "-"}`)
  doc.moveDown()

  /* ===== LIGNES ===== */
  doc.fontSize(12).text("Détail du devis").moveDown(0.5)

  doc.fontSize(10)
  doc.text("Désignation", 40, doc.y, { continued: true })
  doc.text("Qté", 260, doc.y, { continued: true })
  doc.text("PU", 310, doc.y, { continued: true })
  doc.text("Total", 400, doc.y)
  doc.moveDown(0.5)

  devis.lines.forEach((line) => {
    doc.text(line.designation ?? "-", 40, doc.y, { continued: true })
    doc.text(String(line.quantity ?? 0), 260, doc.y, { continued: true })
    doc.text(
      Number(line.unitPrice ?? 0).toFixed(2),
      310,
      doc.y,
      { continued: true }
    )
    doc.text(Number(line.total ?? 0).toFixed(2), 400, doc.y)
  })

  doc.moveDown(2)

  /* ===== TOTAUX ===== */
  doc.fontSize(11)
  doc.text(
    `Total HT : ${Number(devis.subtotal ?? 0).toFixed(2)} FCFA`,
    { align: "right" }
  )
  doc.text(
    `TVA : ${Number(devis.taxAmount ?? 0).toFixed(2)} FCFA`,
    { align: "right" }
  )
  doc.fontSize(13)
  doc.text(
    `TOTAL TTC : ${Number(devis.total ?? 0).toFixed(2)} FCFA`,
    { align: "right" }
  )

  if (devis.status === "draft") {
    doc.moveDown(2)
    doc
      .fillColor("#e67e22")
      .fontSize(10)
      .text(
        "⚠ Ce devis est un brouillon et n’a aucune valeur contractuelle.",
        { align: "center" }
      )
  }

  if (devis.status === "accepted") {
    doc.moveDown(3)
    doc.fontSize(11)
    doc.text("Signature du client :", 40)
    doc.text("Date :", 320)
  }

  return await new Promise((resolve, reject) => {
    const buffers = []
    doc.on("data", (chunk) => buffers.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(buffers)))
    doc.on("error", reject)
    doc.end()
  })
}




