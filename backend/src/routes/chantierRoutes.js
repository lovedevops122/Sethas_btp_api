import express from "express"
import {
  createChantier,
  getAllChantiers,
  getChantierById,
  updateChantier,
  deleteChantier,
  getChantierStats,
} from "../controllers/chantierController.js"

import {
  getDevisByChantier,
  createDevis,
  deleteDevis,
} from "../controllers/devisController.js"

import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

router.use(authenticate)

/* =========================
   CHANTIERS
========================= */

router.post("/", authorize("admin", "manager", "supervisor"), createChantier)
router.get("/", getAllChantiers)
router.get("/:id", getChantierById)
router.get("/:id/stats", getChantierStats)
router.put("/:id", authorize("admin", "manager", "supervisor"), updateChantier)
router.delete("/:id", authorize("admin"), deleteChantier)

/* =========================
   DEVIS DU CHANTIER ✅
========================= */

// 📄 lister devis
router.get(
  "/:chantierId/devis",
  authorize("admin", "manager", "supervisor"),
  getDevisByChantier
)

// ➕ créer devis
router.post(
  "/:chantierId/devis",
  authorize("manager"),
  createDevis
)

// 🗑 supprimer devis (draft uniquement)
router.delete(
  "/:chantierId/devis/:id",
  authorize("manager"),
  deleteDevis
)


export default router

