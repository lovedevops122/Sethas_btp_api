import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"
import FactureLine from "./FactureLine.js"

const Facture = sequelize.define(
  "Facture",
  {
    /* ======================
       IDENTITÉ
    ====================== */
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    reference: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    /* ======================
       RELATIONS
    ====================== */
    chantierId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "chantier_id",
    },

    devisId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "devis_id",
    },

    /* ======================
       TYPE FACTURE
       (défini dans "Voir")
    ====================== */
    type: {
      type: DataTypes.ENUM("incoming", "outgoing"),
      allowNull: false,
      defaultValue: "outgoing", // ✅ sécurité création
      comment: "incoming = fournisseur, outgoing = client",
    },

    /* ======================
       CLIENT / FOURNISSEUR
    ====================== */
    clientName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "client_name",
    },

    clientEmail: {
      type: DataTypes.STRING,
      field: "client_email",
      validate: { isEmail: true },
    },

    clientPhone: {
      type: DataTypes.STRING,
      field: "client_phone",
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    /* ======================
       STATUT
    ====================== */
    status: {
      type: DataTypes.ENUM(
        "draft",
        "sent",
        "partially_paid",
        "paid",
        "overdue",
        "cancelled"
      ),
      defaultValue: "draft",
    },

    /* ======================
       DATES
    ====================== */
    issueDate: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
      field: "issue_date",
    },

    dueDate: {
      type: DataTypes.DATEONLY,
      field: "due_date",
    },

    paymentDate: {
      type: DataTypes.DATEONLY,
      field: "payment_date",
    },

    /* ======================
       FINANCIER
    ====================== */
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    discount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    taxRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 18,
      field: "tax_rate",
    },

    taxAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "tax_amount",
    },

    totalTtc: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "total_ttc",
    },

    amountPaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "amount_paid",
    },

    paymentMethod: {
      type: DataTypes.ENUM(
        "cash",
        "check",
        "transfer",
        "card",
        "other"
      ),
      allowNull: true,
      field: "payment_method",
    },

    notes: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: "factures",
    underscored: true,
    timestamps: true,
  }
)

/* =====================================================
   🔒 GÉNÉRATION RÉFÉRENCE (AVANT VALIDATION)
===================================================== */
Facture.beforeValidate((facture) => {
  if (!facture.reference) {
    facture.reference = `FAC-${Date.now()}`
  }
})

/* =====================================================
   🔁 CALCUL FINANCIER & STATUT
===================================================== */
Facture.beforeSave((facture) => {
  const subtotal = Number(facture.subtotal || 0)
  const discount = Number(facture.discount || 0)

  const taxableBase = Math.max(subtotal - discount, 0)
  const taxAmount =
    taxableBase * (Number(facture.taxRate || 0) / 100)

  facture.taxAmount = taxAmount
  facture.totalTtc = taxableBase + taxAmount

  // ❌ ne jamais modifier une facture annulée
  if (facture.status === "cancelled") return

  const paid = Number(facture.amountPaid || 0)

  // Draft ou Sent sans paiement → on ne touche pas
  if (
    (facture.status === "draft" ||
      facture.status === "sent") &&
    paid === 0
  ) {
    return
  }

  if (paid > 0 && paid < facture.totalTtc) {
    facture.status = "partially_paid"
  }

  if (paid >= facture.totalTtc && facture.totalTtc > 0) {
    facture.status = "paid"
    facture.paymentDate = new Date()
  }
})

/* =====================================================
   🔁 RECALCUL TOTALS DEPUIS LES LIGNES
===================================================== */
Facture.prototype.recalculateTotals = async function () {
  const lines = await FactureLine.findAll({
    where: { factureId: this.id },
  })

  const subtotal = lines.reduce(
    (sum, line) => sum + Number(line.total || 0),
    0
  )

  this.subtotal = subtotal
  await this.save()
}


export default Facture
