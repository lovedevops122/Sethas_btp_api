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
BonAchatLine.beforeSave((line) => {
  line.total = Number(line.quantity) * Number(line.unitPrice)
})

export default BonAchatLine

