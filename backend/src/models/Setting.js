import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Setting = sequelize.define(
  "Setting",
  {
    key: {
      type: DataTypes.STRING,
      primaryKey: true,
    },

    value: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    type: {
      type: DataTypes.ENUM("number", "string", "boolean", "json"),
      defaultValue: "string",
    },

    description: {
      type: DataTypes.STRING,
    },
  },
  {
    tableName: "settings",
    timestamps: true,
  }
)

export default Setting
