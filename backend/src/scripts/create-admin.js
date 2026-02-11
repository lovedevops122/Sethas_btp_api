import bcrypt from "bcryptjs"
import User from "../src/models/User.js"
import sequelize from "../src/config/database.js"

async function createAdmin() {
  await sequelize.authenticate()

  const exists = await User.findOne({
    where: { email: "contact@sethas.net" },
  })

  if (exists) {
    console.log("⚠️ Admin déjà existant")
    process.exit(0)
  }

  const hashedPassword = await bcrypt.hash("Admin@123", 10)

  await User.create({
    email: "contact@sethas.net",
    password: hashedPassword,
    role: "admin",
    firstName: "Admin",
    lastName: "SETHAS",
    isActive: true,
  })

  console.log("✅ Admin initial créé")
  process.exit(0)
}

createAdmin()
