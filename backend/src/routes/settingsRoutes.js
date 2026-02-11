import express from "express"
import { authenticate } from "../middleware/auth.js"
import { getTVA, updateTVA } from "../controllers/settingsController.js"

const router = express.Router()

router.get("/tva", authenticate, getTVA)
router.put("/tva", authenticate, updateTVA)

export default router
