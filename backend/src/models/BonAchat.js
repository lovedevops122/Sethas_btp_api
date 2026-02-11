import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const BonAchat = sequelize.define(
  "BonAchat",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    reference: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    fournisseur: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    chantierId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "chantier_id",
    },

    amountEstimated: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      field: "amount_estimated",
    },

    amountPaid: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "amount_paid",
    },

    status: {
      type: DataTypes.ENUM(
        "draft",
        "submitted",
        "validated_supervisor",
        "validated_admin",
        "paid",
        "delivered",
        "cancelled"
      ),
      defaultValue: "draft",
    },

    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "created_by",
    },

    validatedBySupervisor: {
      type: DataTypes.UUID,
      field: "validated_by_supervisor",
    },

    validatedByAdmin: {
      type: DataTypes.UUID,
      field: "validated_by_admin",
    },
  },
  {
    tableName: "bon_achats",
    underscored: true,
    timestamps: true,
  }
)

/* =========================
   RECALCUL TOTAL
========================= */
BonAchat.prototype.recalculateTotal = async function () {
  const lines = await sequelize.models.BonAchatLine.findAll({
    where: { bonAchatId: this.id },
  })

  const total = lines.reduce(
    (sum, l) => sum + Number(l.total || 0),
    0
  )

  this.amountEstimated = total
  await this.save()
}

/* =========================
   AUTO REFERENCE
========================= */
BonAchat.beforeValidate((bon) => {
  if (!bon.reference) {
    bon.reference = `BA-${Date.now()}`
  }
})

export default BonAchat

