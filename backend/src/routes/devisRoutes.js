import express from "express"
import { authenticate, authorize } from "../middleware/auth.js"
import {
  addDevisLine,
  submitDevis,
  deleteDevisLine,
  updateDevis,
  acceptDevis,
  rejectDevis,
  getDevisById,
  generateDevisPdfController,
} from "../controllers/devisController.js"

const router = express.Router()

/* =========================
   AUTH
========================= */
router.use(authenticate)

/* =========================
   MANAGER ACTIONS
========================= */

// ➕ Ajouter une ligne de devis (draft uniquement)
router.post(
  "/:devisId/lines",
  authorize("manager"),
  addDevisLine
)

// 📤 Soumettre le devis (draft → submitted)
router.post(
  "/:id/submit",
  authorize("manager"),
  submitDevis
)

// 🗑 Supprimer une ligne de devis
router.delete(
  "/lines/:id",
  authorize("manager"),
  deleteDevisLine
)

/* =========================
   ADMIN / SUPERVISOR ACTIONS
========================= */

// ✏️ Modifier un devis (interdit si accepted)
router.put(
  "/:id",
  authorize("admin", "supervisor"),
  updateDevis
)

// ✅ Accepter un devis
router.post(
  "/:id/accept",
  authorize("admin", "supervisor"),
  acceptDevis
)

// ❌ Rejeter un devis
router.post(
  "/:id/reject",
  authorize("admin"),
  rejectDevis
)

/* =========================
   COMMON (LECTURE)
========================= */

// 📄 Générer le PDF du devis
// ⚠️ DOIT être avant "/:id"
router.get(
  "/:id/generate-pdf",
  authorize("admin", "manager", "supervisor"),
  generateDevisPdfController
)

// 🔍 Consulter un devis (détails + lignes)
router.get(
  "/:id",
  authorize("admin", "manager", "supervisor"),
  getDevisById
)

export default router

