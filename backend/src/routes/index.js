import express from "express"

import articleRoutes from "./articleRoutes.js"
import authRoutes from "./authRoutes.js"
import chantierRoutes from "./chantierRoutes.js"
import bonAchatRoutes from "./bonAchatRoutes.js"
import devisRoutes from "./devisRoutes.js"
import factureRoutes from "./factureRoutes.js"
import stockChantierRoutes from "./stockChantierRoutes.js"
import presenceRoutes from "./presenceRoutes.js"
import dashboardRoutes from "./dashboardRoutes.js"
import userRoutes from "./userRoutes.js"
import settingsRoutes from "./settingsRoutes.js"

const router = express.Router()

router.use("/articles", articleRoutes)
router.use("/auth", authRoutes)
router.use("/chantiers", chantierRoutes)
router.use("/bons-achat", bonAchatRoutes)
router.use("/devis", devisRoutes)
router.use("/factures", factureRoutes)
router.use("/stockChantiers", stockChantierRoutes)
router.use("/presences", presenceRoutes)
router.use("/settings", settingsRoutes)
router.use("/dashboard", dashboardRoutes)
router.use("/users", userRoutes)

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
  })
})

export default router

