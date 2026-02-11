import { Devis, DevisLigne, Chantier } from "../models/index.js"

export async function getDevisComplet(devisId) {
  return Devis.findByPk(devisId, {
    include: [
      { model: DevisLigne },
      { model: Chantier },
    ],
  })
}