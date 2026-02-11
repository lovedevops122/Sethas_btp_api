import { Devis, Chantier } from "../models/index.js"
import { Op } from "sequelize"

export async function acceptDevisWorkflow(devis) {
  await Devis.update(
    { status: "rejected" },
    {
      where: {
        chantierId: devis.chantierId,
        id: { [Op.ne]: devis.id },
      },
    }
  )

  await Chantier.update(
    {
      status: "planned",
      budget: devis.total,
      estimatedDuration: devis.estimatedDuration,
    },
    { where: { id: devis.chantierId } }
  )
}
