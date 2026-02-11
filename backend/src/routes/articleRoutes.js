import express from "express"
import {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deactivateArticle,
} from "../controllers/articleController.js"

import { authenticate, authorize } from "../middleware/auth.js"

const router = express.Router()

/* ======================
   AUTH (GLOBAL)
====================== */
router.use(authenticate)

/* ======================
   CONSULTATION ARTICLES
====================== */

/**
 * 📦 Liste des articles actifs
 * 👉 Manager / Supervisor / Admin
 * 👉 Utilisé dans les bons d’achat (select)
 */
router.get(
  "/",
  authorize("admin", "supervisor", "manager"),
  getAllArticles
)

/**
 * 📦 Détail d’un article
 */
router.get(
  "/:id",
  authorize("admin", "supervisor", "manager"),
  getArticleById
)

/* ======================
   ADMIN ONLY
====================== */

/**
 * ➕ Créer un article
 */
router.post(
  "/",
  authorize("admin"),
  createArticle
)

/**
 * ✏️ Mettre à jour un article
 */
router.put(
  "/:id",
  authorize("admin"),
  updateArticle
)

/**
 * ❌ Désactiver un article (soft delete)
 * 👉 jamais de suppression physique
 */
router.put(
  "/:id/deactivate",
  authorize("admin"),
  deactivateArticle
)

export default router

