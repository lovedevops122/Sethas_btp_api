import db from "./models/index.js"

const { User } = db

const seedAdmin = async () => {
  try {
    const email = "contact@sethas.net"
    const plainPassword = "Admin@123"

    const exists = await User.findOne({ where: { email } })
    if (exists) {
      console.log("⚠️ Admin existe déjà")
      process.exit(0)
    }

    // ⚠️ PASSWORD EN CLAIR (LE MODEL SE CHARGE DU HASH)
    await User.create({
      email,
      password: plainPassword,
      firstName: "Admin",
      lastName: "Sethas",
      role: "admin",
      isActive: true,
      mustChangePassword: true,
    })

    console.log("✅ Admin créé avec succès")
    console.log("📧 Email :", email)
    console.log("🔑 Mot de passe :", plainPassword)
    console.log("⚠️ À changer après la première connexion")

    process.exit(0)
  } catch (error) {
    console.error("❌ Erreur lors du seed admin :", error)
    process.exit(1)
  }
}

seedAdmin()

