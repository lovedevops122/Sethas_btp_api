import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Article = sequelize.define(
  "Article",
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

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    category: {
      type: DataTypes.STRING,
    },

    unit: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "unit", // kg, sac, m3, barre…
    },

    minQuantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      field: "min_quantity",
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: "is_active",
    },
  },
  {
    tableName: "articles",
    timestamps: true,
  }
)

export default Article
