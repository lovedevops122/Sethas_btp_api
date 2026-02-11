import express from "express"
import {
  createFacture,
  addFactureLine,
  getAllFactures,
  getFactureById,
  updateFacture,
  cancelFacture,
  recordPayment,
  updateFactureStatus,
  getOverdueFactures,
  getFacturesByChantier,
  generateFactureReceipt,
} from "../controllers/factureController.js"
import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

router.use(authenticate)

/* =====================================================
   CREATE / LIST
===================================================== */
router.post("/", authorize("admin", "manager"), createFacture)
router.get("/", authorize("admin", "manager", "supervisor"), getAllFactures)

/* =====================================================
   ROUTES SPÉCIFIQUES (AVANT /:id)
===================================================== */
router.get(
  "/chantier/:chantierId",
  authorize("admin", "manager", "supervisor"),
  getFacturesByChantier
)

router.get(
  "/overdue",
  authorize("admin", "manager", "supervisor"),
  getOverdueFactures
)

/* =====================================================
   LIGNES DE FACTURE (VOIR FACTURE)
===================================================== */
router.post(
  "/:id/lines",
  authorize("admin", "manager"),
  addFactureLine
)

/* =====================================================
   ROUTES GÉNÉRIQUES
===================================================== */
router.get(
  "/:id",
  authorize("admin", "manager", "supervisor"),
  getFactureById
)

router.put(
  "/:id",
  authorize("admin", "manager", "supervisor"),
  updateFacture
)

router.post(
  "/:id/payment",
  authorize("manager", "supervisor"),
  recordPayment
)

router.patch(
  "/:id/status",
  authorize("manager"),
  updateFactureStatus
)

router.patch(
  "/:id/cancel",
  authorize("admin"),
  cancelFacture
)

router.get(
  "/:id/receipt",
  authorize("admin", "manager", "supervisor"),
  generateFactureReceipt
)


export default router
