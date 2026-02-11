import app from "./app.js"
import { config } from "./config/env.js"
import sequelize, { testConnection } from "./config/database.js"

const PORT = config.server.port

const startServer = async () => {
  try {
    const isConnected = await testConnection()

    if (!isConnected) {
      throw new Error("Failed to connect to database")
    }

    if (config.server.nodeEnv === "development") {
      await sequelize.sync({ alter: false })
      console.log("✅ Database synchronized")
    }

    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║              🏗️  SETHAS BTP API SERVER                     ║
║                                                            ║
║  Server:      http://localhost:${PORT}                         ║
║  API Version: ${config.server.apiVersion}                                      ║
║  Environment: ${config.server.nodeEnv}                                ║
║                                                            ║
║  Status:      ✅ Running                                    ║
║  Database:    ✅ Connected (PostgreSQL)                     ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
      `)
    })
  } catch (error) {
    console.error("❌ Failed to start server:", error)
    process.exit(1)
  }
}

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err)
  process.exit(1)
})

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err)
  process.exit(1)
})

startServer()
