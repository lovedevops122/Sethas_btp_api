import sequelize from "../config/database.js"
import { User, Chantier, Devis, DevisLine, Facture, FactureLine, Stock } from "../models/index.js"

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...")

    await sequelize.sync({ force: true })
    console.log("✅ Database reset")

    const adminUser = await User.create({
      email: "admin@sethas.com",
      password: "admin123",
      firstName: "Admin",
      lastName: "Sethas",
      role: "admin",
      phone: "+33612345678",
      isActive: true,
    })

    const managerUser = await User.create({
      email: "manager@sethas.com",
      password: "manager123",
      firstName: "Jean",
      lastName: "Dupont",
      role: "manager",
      phone: "+33623456789",
      hireDate: "2020-01-15",
      hourlyRate: 35.0,
      isActive: true,
    })

    const workerUser = await User.create({
      email: "worker@sethas.com",
      password: "worker123",
      firstName: "Pierre",
      lastName: "Martin",
      role: "worker",
      phone: "+33634567890",
      hireDate: "2021-06-01",
      hourlyRate: 25.0,
      isActive: true,
    })

    console.log("✅ Users created")

    const chantier1 = await Chantier.create({
      reference: "CH-2024-001",
      name: "Construction Maison Familiale",
      description: "Construction d'une maison individuelle de 150m²",
      clientName: "Famille Durand",
      clientEmail: "durand@example.com",
      clientPhone: "+33645678901",
      address: "15 Rue de la Paix",
      city: "Paris",
      postalCode: "75001",
      status: "in_progress",
      startDate: "2024-01-15",
      endDate: "2024-08-15",
      estimatedDuration: 180,
      budget: 250000,
      actualCost: 120000,
      progress: 55,
      managerId: managerUser.id,
    })

    const chantier2 = await Chantier.create({
      reference: "CH-2024-002",
      name: "Rénovation Appartement",
      description: "Rénovation complète d'un appartement 80m²",
      clientName: "M. Dubois",
      clientEmail: "dubois@example.com",
      clientPhone: "+33656789012",
      address: "42 Avenue des Champs",
      city: "Lyon",
      postalCode: "69001",
      status: "planned",
      startDate: "2024-03-01",
      endDate: "2024-05-30",
      estimatedDuration: 90,
      budget: 80000,
      actualCost: 0,
      progress: 0,
      managerId: managerUser.id,
    })

    console.log("✅ Chantiers created")

    const devis1 = await Devis.create({
      reference: "DEV-2024-001",
      chantierId: chantier1.id,
      clientName: "Famille Durand",
      clientEmail: "durand@example.com",
      title: "Devis Construction Maison",
      description: "Devis complet pour la construction",
      status: "accepted",
      issueDate: "2023-12-01",
      validUntil: "2024-01-01",
      taxRate: 20,
    })

    await DevisLine.bulkCreate([
      {
        devisId: devis1.id,
        description: "Maçonnerie et fondations",
        quantity: 1,
        unit: "forfait",
        unitPrice: 50000,
        total: 50000,
        order: 0,
      },
      {
        devisId: devis1.id,
        description: "Charpente et couverture",
        quantity: 150,
        unit: "m²",
        unitPrice: 200,
        total: 30000,
        order: 1,
      },
      {
        devisId: devis1.id,
        description: "Électricité",
        quantity: 1,
        unit: "forfait",
        unitPrice: 15000,
        total: 15000,
        order: 2,
      },
    ])

    await devis1.update({
      subtotal: 95000,
      taxAmount: 19000,
      total: 114000,
    })

    console.log("✅ Devis created")

    const facture1 = await Facture.create({
      reference: "FACT-2024-001",
      chantierId: chantier1.id,
      devisId: devis1.id,
      clientName: "Famille Durand",
      clientEmail: "durand@example.com",
      title: "Facture Acompte 30%",
      status: "paid",
      issueDate: "2024-01-15",
      dueDate: "2024-02-15",
      paymentDate: "2024-02-10",
      taxRate: 20,
      paymentMethod: "transfer",
    })

    await FactureLine.bulkCreate([
      {
        factureId: facture1.id,
        description: "Acompte 30% - Maçonnerie",
        quantity: 1,
        unit: "forfait",
        unitPrice: 15000,
        total: 15000,
        order: 0,
      },
      {
        factureId: facture1.id,
        description: "Acompte 30% - Charpente",
        quantity: 1,
        unit: "forfait",
        unitPrice: 9000,
        total: 9000,
        order: 1,
      },
    ])

    await facture1.update({
      subtotal: 24000,
      taxAmount: 4800,
      total: 28800,
      amountPaid: 28800,
    })

    console.log("✅ Factures created")

    await Stock.bulkCreate([
      {
        reference: "STK-001",
        name: "Ciment Portland",
        description: "Sac de ciment 25kg",
        category: "Matériaux de base",
        unit: "sac",
        quantity: 150,
        minQuantity: 50,
        unitPrice: 8.5,
        supplier: "Lafarge",
        location: "Entrepôt A",
        status: "available",
      },
      {
        reference: "STK-002",
        name: "Briques rouges",
        description: "Briques de construction standard",
        category: "Matériaux de base",
        unit: "unité",
        quantity: 5000,
        minQuantity: 1000,
        unitPrice: 0.5,
        supplier: "Briqueterie du Nord",
        location: "Entrepôt A",
        status: "available",
      },
      {
        reference: "STK-003",
        name: "Câble électrique 2.5mm²",
        description: "Câble électrique pour installation",
        category: "Électricité",
        unit: "mètre",
        quantity: 25,
        minQuantity: 100,
        unitPrice: 1.2,
        supplier: "Legrand",
        location: "Entrepôt B",
        status: "low_stock",
      },
      {
        reference: "STK-004",
        name: "Plaque de plâtre BA13",
        description: "Plaque de plâtre standard 120x250cm",
        category: "Isolation",
        unit: "plaque",
        quantity: 80,
        minQuantity: 30,
        unitPrice: 6.8,
        supplier: "Placo",
        location: "Entrepôt C",
        status: "available",
      },
    ])

    console.log("✅ Stock items created")

    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║              ✅ DATABASE SEEDED SUCCESSFULLY                ║
║                                                            ║
║  Test Accounts:                                            ║
║  ─────────────                                             ║
║  Admin:    admin@sethas.com    / admin123                  ║
║  Manager:  manager@sethas.com  / manager123                ║
║  Worker:   worker@sethas.com   / worker123                 ║
║                                                            ║
║  Sample Data Created:                                      ║
║  ─────────────────────                                     ║
║  • 3 Users                                                 ║
║  • 2 Chantiers                                             ║
║  • 1 Devis with lines                                      ║
║  • 1 Facture with lines                                    ║
║  • 4 Stock items                                           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `)

    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDatabase()
