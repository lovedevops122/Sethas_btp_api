import Article from "../models/Article.js"

/* =========================
   GET /articles
========================= */
export const getAllArticles = async (req, res) => {
  try {
    const articles = await Article.findAll({
      where: { isActive: true },
      order: [["name", "ASC"]],
    })

    // ✅ Format uniforme
    res.json({ 
      success: true,
      data: articles 
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ 
      success: false,
      message: "Erreur chargement articles" 
    })
  }
}

/* =========================
   GET /articles/:id
========================= */
export const getArticleById = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id)

    if (!article) {
      return res.status(404).json({ 
        success: false,
        message: "Article introuvable" 
      })
    }

    res.json({ 
      success: true,
      data: article  // ✅ Pas besoin de wrapper dans { article }
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ 
      success: false,
      message: "Erreur article" 
    })
  }
}

/* =========================
   POST /articles
========================= */
export const createArticle = async (req, res) => {
  try {
    const {
      reference,
      name,
      description,
      category,
      unit,
      minQuantity,
    } = req.body

    if (!reference || !name || !unit) {
      return res.status(400).json({
        success: false,
        message: "reference, name et unit requis",
      })
    }

    const exists = await Article.findOne({
      where: { reference },
    })

    if (exists) {
      return res.status(409).json({ 
        success: false,
        message: "Référence déjà utilisée" 
      })
    }

    const article = await Article.create({
      reference,
      name,
      description,
      category,
      unit,
      minQuantity,
    })

    res.status(201).json({ 
      success: true,
      data: article 
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ 
      success: false,
      message: "Erreur création article" 
    })
  }
}

/* =========================
   PUT /articles/:id
========================= */
export const updateArticle = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id)

    if (!article) {
      return res.status(404).json({ 
        success: false,
        message: "Article introuvable" 
      })
    }

    await article.update(req.body)

    res.json({ 
      success: true,
      data: article 
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ 
      success: false,
      message: "Erreur mise à jour article" 
    })
  }
}

/* =========================
   PATCH /articles/:id/deactivate
========================= */
export const deactivateArticle = async (req, res) => {
  try {
    const article = await Article.findByPk(req.params.id)

    if (!article) {
      return res.status(404).json({ 
        success: false,
        message: "Article introuvable" 
      })
    }

    article.isActive = false
    await article.save()

    res.json({ 
      success: true,
      data: article 
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ 
      success: false,
      message: "Erreur désactivation article" 
    })
  }
}