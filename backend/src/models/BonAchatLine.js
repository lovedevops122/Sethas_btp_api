import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const BonAchatLine = sequelize.define(
  "BonAchatLine",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    bonAchatId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "bon_achat_id",
    },

    designation: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    unitPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "unit_price",
    },

    total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "bon_achat_lines",
    underscored: true,
    timestamps: false,
  }
)

/* =========================
   CALCUL TOTAL LIGNE
========================= */
BonAchatLine.beforeValidate((line) => {
  if (!line.designation) {
    line.designation = "Ligne bon d’achat"
  }

  const quantity = Number(line.quantity || 0)
  const unitPrice = Number(line.unitPrice || 0)
  line.total = quantity * unitPrice
})

BonAchatLine.beforeSave((line) => {
  const quantity = Number(line.quantity || 0)
  const unitPrice = Number(line.unitPrice || 0)
  line.total = quantity * unitPrice
})

export default BonAchatLine

