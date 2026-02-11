import express from "express"
import {
  createBonAchat,
  submitBonAchat,
  validateBySupervisor,
  validateByAdmin,
  payBonAchat,
  deliverBonAchat,
  cancelBonAchat,
  getAllBonAchats,
  getBonAchatById,
  generateBonAchatPdfController,
} from "../controllers/bonAchatController.js"

import {
  addBonAchatLine,
  deleteBonAchatLine,
} from "../controllers/bonAchatLineController.js"

// ✅ CORRECTION : authorize vient de auth.js
import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

/* ======================
   AUTH (GLOBAL)
====================== */
router.use(authenticate)

/* ======================
   CRUD
====================== */
router.post(
  "/",
  authorize("worker", "manager"),
  createBonAchat
)

router.get(
  "/",
  authorize("admin", "supervisor", "manager", "worker"),
  getAllBonAchats
)

/* ======================
   LIGNES BON D’ACHAT
====================== */
router.post(
  "/:id/lines",
  authorize("worker", "manager"),
  addBonAchatLine
)

router.delete(
  "/lines/:lineId",
  authorize("worker", "manager"),
  deleteBonAchatLine
)

/* ======================
   WORKFLOW
====================== */
router.put(
  "/:id/submit",
  authorize("worker", "manager"),
  submitBonAchat
)

router.put(
  "/:id/validate-supervisor",
  authorize("supervisor"),
  validateBySupervisor
)

router.put(
  "/:id/validate-admin",
  authorize("admin"),
  validateByAdmin
)

router.put(
  "/:id/pay",
  authorize("admin", "manager"),
  payBonAchat
)

router.put(
  "/:id/deliver",
  authorize("admin"),
  deliverBonAchat
)

router.put(
  "/:id/cancel",
  authorize("admin"),
  cancelBonAchat
)

/* ======================
   📄 PDF (AVANT :id)
====================== */
router.get(
  "/:id/generate-pdf",
  authorize("admin", "supervisor", "manager"),
  generateBonAchatPdfController
)

/* ======================
   DÉTAIL (TOUJOURS À LA FIN)
====================== */
router.get(
  "/:id",
  authorize("admin", "supervisor", "manager", "worker"),
  getBonAchatById
)

export default router
