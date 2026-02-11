import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Devis = sequelize.define(
  "Devis",
  {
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

    chantierId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "chantier_id",
    },

    clientName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "client_name",
    },

    clientEmail: {
      type: DataTypes.STRING,
      field: "client_email",
    },

    clientPhone: {
      type: DataTypes.STRING,
      field: "client_phone",
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: DataTypes.TEXT,

    status: {
      type: DataTypes.ENUM(
        "draft",
        "submitted",
        "accepted",
        "rejected",
        "expired"
      ),
      defaultValue: "draft",
    },

    issueDate: {
      type: DataTypes.DATEONLY,
      defaultValue: DataTypes.NOW,
      field: "issue_date",
    },

    validUntil: {
      type: DataTypes.DATEONLY,
      field: "valid_until",
    },

    acceptedAt: {
      type: DataTypes.DATE,
      field: "accepted_at",
    },

    /* ===== FINANCIER ===== */

    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    discount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    contingencyRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 8,
      field: "contingency_rate",
    },

    contingencyAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "contingency_amount",
    },

    marginRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 12,
      field: "margin_rate",
    },

    marginAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "margin_amount",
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

    total: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    /* ===== PRÉVISION ===== */

    estimatedDuration: {
      type: DataTypes.INTEGER,
      field: "estimated_duration",
      comment: "Durée estimée chantier (jours)",
    },
  },
  {
    tableName: "devis",
    underscored: true,
    timestamps: true,
  }
)

/* =====================================================
   HOOKS – CALCUL AUTOMATIQUE DES MONTANTS
===================================================== */
Devis.beforeSave((devis) => {
  const subtotal = Number(devis.subtotal || 0)
  const discount = Number(devis.discount || 0)

  const contingencyAmount = subtotal * (Number(devis.contingencyRate || 0) / 100)
  const marginAmount = subtotal * (Number(devis.marginRate || 0) / 100)

  const taxableBase = subtotal - discount + contingencyAmount + marginAmount
  const taxAmount = taxableBase * (Number(devis.taxRate || 0) / 100)

  devis.contingencyAmount = contingencyAmount
  devis.marginAmount = marginAmount
  devis.taxAmount = taxAmount
  devis.total = taxableBase + taxAmount
})

export default Devis

