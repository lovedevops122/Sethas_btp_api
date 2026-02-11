import sequelize, { testConnection } from "../config/database.js"
import "../models/index.js"

const syncDatabase = async () => {
  try {
    await testConnection()

    console.log("🔄 Starting database synchronization...")

    await sequelize.sync({ force: false, alter: true })

    console.log("✅ Database synchronized successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error synchronizing database:", error)
    process.exit(1)
  }
}

syncDatabase()
