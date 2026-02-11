import express from "express"
import {
  checkIn,
  checkOut,
  createPresence,
  getAllPresences,
  getPresenceById,
  updatePresence,
  validatePresence,
  deletePresence,
  getUserPresences,
} from "../controllers/presenceController.js"
import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

router.use(authenticate)

router.post("/check-in", checkIn)
router.post("/check-out", checkOut)
router.get("/my-presences", getUserPresences)
router.post("/", authorize("admin", "worker", "supervisor"), createPresence)
router.get("/", authorize("admin", "manager", "supervisor"), getAllPresences)
router.get("/:id", getPresenceById)
router.put("/:id", authorize("admin", "worker", "supervisor"), updatePresence)
router.patch("/:id/validate", authorize("admin", "worker", "supervisor"), validatePresence)
router.delete("/:id", authorize("admin"), deletePresence)

export default router
