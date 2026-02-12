import User from "./User.js"
import Chantier from "./Chantier.js"
import Article from "./Article.js"
import StockChantier from "./StockChantier.js"
import StockMovement from "./StockMovement.js"
import Presence from "./Presence.js"
import BonAchat from "./BonAchat.js"
import BonAchatLine from "./BonAchatLine.js"
import Devis from "./Devis.js"
import DevisLine from "./DevisLine.js"
import Facture from "./Facture.js"
import FactureLine from "./FactureLine.js"

/* ===========================
   USER ↔ CHANTIER
=========================== */

User.hasMany(Chantier, {
  foreignKey: "manager_id",
  as: "chantiers",
})

Chantier.belongsTo(User, {
  foreignKey: "manager_id",
  as: "manager",
})

/* ===========================
   CHANTIER ↔ DEVIS
=========================== */

Chantier.hasMany(Devis, {
  foreignKey: "chantier_id",
  as: "devis",
})

Devis.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

Devis.hasMany(DevisLine, {
  foreignKey: "devis_id",
  as: "lines",
  onDelete: "CASCADE",
})

DevisLine.belongsTo(Devis, {
  foreignKey: "devis_id",
  as: "devis",
})

/* ===========================
   DEVIS ↔ FACTURES
=========================== */

Devis.hasMany(Facture, {
  foreignKey: "devis_id",
  as: "factures",
})

Facture.belongsTo(Devis, {
  foreignKey: "devis_id",
  as: "devis",
})

Chantier.hasMany(Facture, {
  foreignKey: "chantier_id",
  as: "factures",
})

Facture.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

Facture.hasMany(FactureLine, {
  foreignKey: "facture_id",
  as: "lines",
  onDelete: "CASCADE",
})

FactureLine.belongsTo(Facture, {
  foreignKey: "facture_id",
  as: "facture",
})

/* ===========================
   ARTICLE ↔ STOCK CHANTIER
=========================== */

Article.hasMany(StockChantier, {
  foreignKey: "article_id",
  as: "stocksChantier",
})

StockChantier.belongsTo(Article, {
  foreignKey: "article_id",
  as: "article",
})

Chantier.hasMany(StockChantier, {
  foreignKey: "chantier_id",
  as: "stocks",
})

StockChantier.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

/* ===========================
   STOCK CHANTIER ↔ MOUVEMENTS
=========================== */

StockChantier.hasMany(StockMovement, {
  foreignKey: "chantier_id",
  sourceKey: "chantier_id",
  as: "movements",
})

StockMovement.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

StockMovement.belongsTo(Article, {
  foreignKey: "article_id",
  as: "article",
})

StockMovement.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
})

/* ===========================
   PRÉSENCES
=========================== */

Presence.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
})

Presence.belongsTo(User, {
  foreignKey: "validated_by",
  as: "validator",
})

Presence.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

Chantier.hasMany(Presence, {
  foreignKey: "chantier_id",
  as: "presences",
})

/* ===========================
   BONS D’ACHAT
=========================== */

BonAchat.belongsTo(Chantier, {
  foreignKey: "chantier_id",
  as: "chantier",
})

BonAchat.belongsTo(User, {
  foreignKey: "created_by",
  as: "creator",
})

BonAchat.hasMany(BonAchatLine, {
  foreignKey: "bon_achat_id",
  as: "lines",
  onDelete: "CASCADE",
})

BonAchatLine.belongsTo(BonAchat, {
  foreignKey: "bon_achat_id",
  as: "bon",
})

/* ===========================
   EXPORTS
=========================== */

export {
  User,
  Chantier,
  Article,
  StockChantier,
  StockMovement,
  Presence,
  BonAchat,
  BonAchatLine,
  Devis,
  DevisLine,
  Facture,
  FactureLine,
}

export default {
  User,
  Chantier,
  Article,
  StockChantier,
  StockMovement,
  Presence,
  BonAchat,
  BonAchatLine,
  Devis,
  DevisLine,
  Facture,
  FactureLine,
}

