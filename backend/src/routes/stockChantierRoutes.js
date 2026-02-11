import express from "express"
import {
  getStockByChantier,
  consumeStock,
  returnStock,
  getStockMovements,
} from "../controllers/stockChantierController.js"
import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

/* ======================
   AUTH
====================== */
router.use(authenticate)

/* ======================
   📦 STOCK CHANTIER
====================== */

/**
 * 📦 Stock d’un chantier
 * GET /stocks?chantierId=...
 */
router.get(
  "/",
  authorize("admin", "supervisor", "manager", "worker"),
  getStockByChantier
)

/**
 * ➖ Consommation stock
 * POST /stocks/consume
 */
router.post(
  "/consume",
  authorize("manager", "supervisor"),
  consumeStock
)

/**
 * ↩️ Retour / ajustement stock
 * POST /stocks/return
 */
router.post(
  "/return",
  authorize("supervisor", "admin"),
  returnStock
)

/**
 * 📊 Historique mouvements
 * GET /stocks/movements
 */
router.get(
  "/movements",
  authorize("admin", "supervisor", "manager"),
  getStockMovements
)

export default router

