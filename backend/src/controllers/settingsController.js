import { getSetting, setSetting } from "../services/settingsService.js"

/* ===========================
   GET TVA
=========================== */
export const getTVA = async (req, res) => {
  const tva = await getSetting("TVA_RATE", 18)

  res.json({
    success: true,
    data: { tva },
  })
}

/* ===========================
   UPDATE TVA (ADMIN)
=========================== */
export const updateTVA = async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Accès refusé",
    })
  }

  const { tva } = req.body

  if (typeof tva !== "number" || tva < 0 || tva > 100) {
    return res.status(400).json({
      success: false,
      message: "TVA invalide",
    })
  }

  await setSetting("TVA_RATE", tva, "number")

  res.json({
    success: true,
    message: "TVA mise à jour",
  })
}
