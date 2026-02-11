import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Presence = sequelize.define(
  "Presence",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    chantierId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "chantiers",
        key: "id",
      },
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    checkIn: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    checkOut: {
      type: DataTypes.TIME,
    },
    totalHours: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM("present", "absent", "late", "half_day", "leave"),
      defaultValue: "present",
    },
    notes: {
      type: DataTypes.TEXT,
    },
    isValidated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    validatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    tableName: "presences",
    indexes: [
      {
        unique: true,
        fields: ["user_id", "date"],
      },
    ],
  },
)

export default Presence
