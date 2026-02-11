import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"

const Chantier = sequelize.define(
  "Chantier",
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

    clientName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "client_name",
    },

    clientEmail: {
      type: DataTypes.STRING,
      field: "client_email",
      validate: { isEmail: true },
    },

    clientPhone: {
      type: DataTypes.STRING,
      field: "client_phone",
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    city: {
      type: DataTypes.STRING,
    },

    postalCode: {
      type: DataTypes.STRING,
      field: "postal_code",
    },

    status: {
      type: DataTypes.ENUM(
        "draft",
        "planned",
        "launched",
        "in_progress",
        "paused",
        "completed",
        "delivered",
        "archived",
        "cancelled"
      ),
      defaultValue: "draft",
    },

    startDate: {
      type: DataTypes.DATEONLY,
      field: "start_date",
    },

    endDate: {
      type: DataTypes.DATEONLY,
      field: "end_date",
    },

    estimatedDuration: {
      type: DataTypes.INTEGER,
      field: "estimated_duration",
      comment: "Duration in days",
    },

    budget: {
      type: DataTypes.DECIMAL(12, 2),
    },

    actualCost: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
      field: "actual_cost",
    },

    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100,
      },
    },

    notes: {
      type: DataTypes.TEXT,
    },

    managerId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "manager_id",
    },
  },
  {
    tableName: "chantiers",
    timestamps: true,
    underscored: true,
  }
)

export default Chantier
