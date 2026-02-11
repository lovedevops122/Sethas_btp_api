import express from "express"
import {
  getDashboardStats,
  getRecentActivities,
  getFinancialChart,
  getChantiersProgress,
} from "../controllers/dashboardController.js"
import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

router.use(authenticate)
router.use(authorize("admin", "manager", "supervisor"))

router.get("/stats", getDashboardStats)
router.get("/activities", getRecentActivities)
router.get("/financial-chart", getFinancialChart)
router.get("/chantiers-progress", getChantiersProgress)

export default router
