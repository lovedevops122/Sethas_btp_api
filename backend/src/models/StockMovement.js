// models/StockMovement.js
import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const StockMovement = sequelize.define("StockMovement", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },

  chantierId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: "chantier_id",
  },

  articleId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: "article_id",
  },

  quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },

  movementType: {
    type: DataTypes.ENUM("ENTREE", "SORTIE"),
    allowNull: false,
    field: "movement_type",
  },

  reason: {
    type: DataTypes.ENUM(
      "BON_ACHAT_LIVRE",
      "CONSOMMATION",
      "RETOUR",
      "AFFECTATION_SORTIE",
      "AFFECTATION_ENTREE"
    ),
    allowNull: false,
  },

  referenceType: {
    type: DataTypes.ENUM("BON_ACHAT", "CHANTIER"),
  },

  referenceId: {
    type: DataTypes.UUID,
  },

  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: "user_id",
  },

  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: "stock_movements",
})

export default StockMovement

