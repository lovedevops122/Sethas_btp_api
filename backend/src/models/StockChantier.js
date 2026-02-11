// models/StockChantier.js
import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const StockChantier = sequelize.define("StockChantier", {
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
    defaultValue: 0,
  },
}, {
  tableName: "stock_chantiers",
  uniqueKeys: {
    unique_stock_chantier: {
      fields: ["chantier_id", "article_id"],
    },
  },
})

export default StockChantier

