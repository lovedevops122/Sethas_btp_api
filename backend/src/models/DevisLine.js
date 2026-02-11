import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const DevisLine = sequelize.define(
  "DevisLine",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    devisId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "devis_id",
    },

    type: {
      type: DataTypes.ENUM("material", "labor", "equipment", "service"),
      allowNull: false,
    },

    // 🔹 OPTIONNEL (court)
    designation: {
      type: DataTypes.STRING,
      allowNull: true, // ✅ CORRECTION CRITIQUE
    },

    // 🔹 OBLIGATOIRE (métier)
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    unit: {
      type: DataTypes.STRING,
      defaultValue: "u",
    },

    unitPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "unit_price",
    },

    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    contingencyRate: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
      field: "contingency_rate",
    },

    contingencyAmount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "contingency_amount",
    },

    total: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    estimatedDuration: {
      type: DataTypes.INTEGER,
      field: "estimated_duration",
    },

    estimatedStockQty: {
      type: DataTypes.DECIMAL(10, 2),
      field: "estimated_stock_qty",
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "devis_lines",
    underscored: true,
    timestamps: true,
  }
)

/* =====================================================
   HOOK – SÉCURITÉ MÉTIER (AVANT VALIDATION)
===================================================== */
DevisLine.beforeValidate((line) => {
  // 🔹 Jamais NULL
  if (!line.designation) {
    line.designation =
      line.description || "Ligne de devis"
  }

  if (!line.description) {
    line.description = line.designation
  }

  const quantity = Number(line.quantity || 0)
  const unitPrice = Number(line.unitPrice || 0)

  const subtotal = quantity * unitPrice
  const contingencyAmount =
    subtotal * (Number(line.contingencyRate || 0) / 100)

  line.subtotal = subtotal
  line.contingencyAmount = contingencyAmount
  line.total = subtotal + contingencyAmount
})

export default DevisLine
