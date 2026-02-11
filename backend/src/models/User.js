import { DataTypes } from "sequelize"
import sequelize from "../config/database.js"
import bcrypt from "bcryptjs"

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("admin", "manager", "supervisor", "worker"),
      defaultValue: "worker",
    },

    /* ✅ AJOUT OBLIGATOIRE */
    mustChangePassword: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    phone: DataTypes.STRING,
    address: DataTypes.TEXT,
    dateOfBirth: DataTypes.DATEONLY,
    hireDate: DataTypes.DATEONLY,
    hourlyRate: DataTypes.DECIMAL(10, 2),

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    lastLogin: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: "users",
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 12)
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 12)
        }
      },
    },
  },
)

User.prototype.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

User.prototype.toJSON = function () {
  const values = { ...this.get() }
  delete values.password
  return values
}

export default User
