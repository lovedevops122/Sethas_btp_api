import PDFDocument from "pdfkit"
import path from "path"
import fs from "fs"

import BonAchat from "../models/BonAchat.js"
import BonAchatLine from "../models/BonAchatLine.js"
import Chantier from "../models/Chantier.js"

/* =========================
   STATUS HELPER
========================= */
function getStatusInfo(status) {
  switch (status) {
    case "validated_admin":
      return { label: "BON D’ACHAT VALIDÉ", color: "#27ae60" }
    case "paid":
      return { label: "BON D’ACHAT PAYÉ", color: "#2980b9" }
    case "delivered":
      return { label: "BON D’ACHAT LIVRÉ", color: "#8e44ad" }
    default:
      return { label: "BON D’ACHAT BROUILLON", color: "#f39c12" }
  }
}

/* =========================
   PDF GENERATOR
========================= */
export async function generateBonAchatPdf(bonAchatId) {
  const bon = await BonAchat.findByPk(bonAchatId, {
    include: [
      { model: BonAchatLine, as: "lines" },
      { model: Chantier, as: "chantier" },
    ],
  })

  if (!bon) {
    throw new Error("Bon d’achat introuvable")
  }

  /* ===== LOGO ===== */
  const logoPath = path.resolve(
    process.cwd(),
    "..",
    "public",
    "logo-sethas.png"
  )

  if (!fs.existsSync(logoPath)) {
    throw new Error("Logo SETHAS introuvable")
  }

  const doc = new PDFDocument({ size: "A4", margin: 40 })
  const statusInfo = getStatusInfo(bon.status)

  return await new Promise((resolve, reject) => {
    const buffers = []

    doc.on("data", (chunk) => buffers.push(chunk))
    doc.on("end", () => resolve(Buffer.concat(buffers)))
    doc.on("error", reject)

    /* =========================
       HEADER
    ========================= */
    doc.image(logoPath, 40, 30, { width: 90 })

    doc
      .fontSize(18)
      .text("BON D’ACHAT", 0, 40, { align: "right" })
      .fontSize(10)
      .text(`Référence : ${bon.reference}`, { align: "right" })
      .text(
        `Date : ${new Date(bon.createdAt).toLocaleDateString()}`,
        { align: "right" }
      )

    doc
      .moveDown(0.5)
      .fillColor(statusInfo.color)
      .fontSize(11)
      .text(statusInfo.label, { align: "right" })
      .fillColor("#000")

    doc.moveDown(2)

    /* =========================
       INFOS
    ========================= */
    doc.fontSize(11)
    doc.text(`Fournisseur : ${bon.fournisseur}`)
    doc.text(`Chantier : ${bon.chantier?.name || "-"}`)

    doc.moveDown(1.5)

    /* =========================
       TABLE HEADER
    ========================= */
    doc.fontSize(11).text("Détail du bon d’achat")
    doc.moveDown(0.5)

    const startY = doc.y

    doc
      .fontSize(10)
      .text("Désignation", 40, startY)
      .text("Qté", 280, startY, { width: 50, align: "right" })
      .text("PU", 340, startY, { width: 80, align: "right" })
      .text("Total", 430, startY, { width: 100, align: "right" })

    doc
      .moveTo(40, startY + 12)
      .lineTo(540, startY + 12)
      .stroke()

    doc.moveDown(1)

    /* =========================
       LIGNES
    ========================= */
    bon.lines.forEach((line) => {
      doc
        .fontSize(10)
        .text(line.designation, 40, doc.y)
        .text(String(line.quantity), 280, doc.y, {
          width: 50,
          align: "right",
        })
        .text(
          Number(line.unitPrice || 0).toLocaleString(),
          340,
          doc.y,
          { width: 80, align: "right" }
        )
        .text(
          Number(line.total || 0).toLocaleString(),
          430,
          doc.y,
          { width: 100, align: "right" }
        )

      doc.moveDown(0.8)
    })

    /* =========================
       TOTAUX (ANTI-NaN)
    ========================= */
    const totalHT = bon.lines.reduce(
      (sum, l) => sum + Number(l.total || 0),
      0
    )

    const taxRate = Number(bon.taxRate || 0)
    const taxAmount = (totalHT * taxRate) / 100
    const totalTTC = totalHT + taxAmount

    doc.moveDown(1)

    const boxX = 320
    const boxY = doc.y

    doc.rect(boxX, boxY, 220, 80).stroke()

    doc
      .fontSize(10)
      .text(
        `Total HT : ${totalHT.toLocaleString()} FCFA`,
        boxX + 10,
        boxY + 10
      )
      .text(
        `TVA (${taxRate}%) : ${taxAmount.toLocaleString()} FCFA`,
        boxX + 10,
        boxY + 30
      )
      .fontSize(12)
      .text(
        `TOTAL TTC : ${totalTTC.toLocaleString()} FCFA`,
        boxX + 10,
        boxY + 55
      )

    /* =========================
       SIGNATURE
    ========================= */
    doc.moveDown(5)
    doc.fontSize(11)
    doc.text("Signature fournisseur :", 40)
    doc.text("Date :", 350)

    doc.end()
  })
}



