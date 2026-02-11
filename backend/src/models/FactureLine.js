import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"
import Facture from "./Facture.js"

const FactureLine = sequelize.define(
  "FactureLine",
  {
    /* ======================
       IDENTITÉ
    ====================== */
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    /* ======================
       RELATION
    ====================== */
    factureId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "facture_id",
    },

    /* ======================
       CONTENU
    ====================== */
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 1,
    },

    unit: {
      type: DataTypes.STRING,
      defaultValue: "unit",
    },

    unitPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "unit_price",
    },

    total: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "facture_lines",
    underscored: true,
    timestamps: true,
  }
)


/* =====================================================
   🔢 CALCUL AUTOMATIQUE TOTAL LIGNE
===================================================== */
FactureLine.beforeSave((line) => {
  const quantity = Number(line.quantity || 0)
  const unitPrice = Number(line.unitPrice || 0)

  line.total = quantity * unitPrice
})

/* =====================================================
   🔁 RECALCUL AUTOMATIQUE FACTURE PAR LIGNE
===================================================== */
const recalcFacture = async (line) => {
  const facture = await Facture.findByPk(line.factureId)
  if (facture) {
    await facture.recalculateTotals()
  }
}

FactureLine.afterCreate(recalcFacture)
FactureLine.afterUpdate(recalcFacture)
FactureLine.afterDestroy(recalcFacture)



export default FactureLine
