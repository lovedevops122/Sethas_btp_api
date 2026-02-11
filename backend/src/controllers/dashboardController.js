import { Op, fn, col, literal } from "sequelize"
import Chantier from "../models/Chantier.js"
import Devis from "../models/Devis.js"
import Facture from "../models/Facture.js"
import StockChantier from "../models/StockChantier.js"
import Article from "../models/Article.js"
import Presence from "../models/Presence.js"
import User from "../models/User.js"

/* =====================================================
   📊 DASHBOARD STATS
===================================================== */
export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date()
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [
      totalChantiers,
      activeChantiers,
      totalDevis,
      pendingDevis,
      totalFactures,
      unpaidFactures,
      overdueFactures,
      todayPresences,
      totalUsers,
    ] = await Promise.all([
      Chantier.count(),
      Chantier.count({ where: { status: "in_progress" } }),
      Devis.count(),
      Devis.count({ where: { status: { [Op.in]: ["draft", "sent"] } } }),
      Facture.count(),
      Facture.count({ where: { status: { [Op.notIn]: ["paid", "cancelled"] } } }),
      Facture.count({
        where: {
          dueDate: { [Op.lt]: today },
          status: { [Op.notIn]: ["paid", "cancelled"] },
        },
      }),
      Presence.count({
        where: {
          date: today.toISOString().split("T")[0],
        },
      }),
      User.count({ where: { isActive: true } }),
    ])

    /* ======================
       📦 LOW STOCK (CALCULÉ)
    ====================== */
    const lowStockCount = await StockChantier.count({
      include: [
        {
          model: Article,
          as: "article",
          required: true,
        },
      ],
      where: literal(`"StockChantier"."quantity" <= "article"."min_quantity"`),
    })

    /* ======================
       💰 REVENUE
    ====================== */
    const [totalRevenue, pendingRevenue, recentRevenue] = await Promise.all([
      Facture.sum("total", { where: { status: "paid" } }),
      Facture.sum("total", {
        where: { status: { [Op.notIn]: ["paid", "cancelled"] } },
      }),
      Facture.sum("total", {
        where: {
          status: "paid",
          paymentDate: { [Op.gte]: thirtyDaysAgo },
        },
      }),
    ])

    res.json({
      success: true,
      data: {
        chantiers: {
          total: totalChantiers,
          active: activeChantiers,
        },
        devis: {
          total: totalDevis,
          pending: pendingDevis,
        },
        factures: {
          total: totalFactures,
          unpaid: unpaidFactures,
          overdue: overdueFactures,
        },
        revenue: {
          total: totalRevenue || 0,
          pending: pendingRevenue || 0,
          last30Days: recentRevenue || 0,
        },
        stock: {
          lowStock: lowStockCount,
        },
        presences: {
          today: todayPresences,
        },
        users: {
          active: totalUsers,
        },
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard stats",
      error: error.message,
    })
  }
}

/* =====================================================
   🕒 RECENT ACTIVITIES
===================================================== */
export const getRecentActivities = async (req, res) => {
  try {
    const limitNum = Number(req.query.limit || 20)

    const [recentChantiers, recentDevis, recentFactures, recentPresences] =
      await Promise.all([
        Chantier.findAll({
          limit: Math.floor(limitNum / 4),
          order: [["createdAt", "DESC"]],
          attributes: ["id", "reference", "name", "status", "createdAt"],
          include: [
            {
              model: User,
              as: "manager",
              attributes: ["firstName", "lastName"],
            },
          ],
        }),
        Devis.findAll({
          limit: Math.floor(limitNum / 4),
          order: [["createdAt", "DESC"]],
          attributes: ["id", "reference", "title", "status", "total", "createdAt"],
        }),
        Facture.findAll({
          limit: Math.floor(limitNum / 4),
          order: [["createdAt", "DESC"]],
          attributes: ["id", "reference", "title", "status", "total", "createdAt"],
        }),
        Presence.findAll({
          limit: Math.floor(limitNum / 4),
          order: [["createdAt", "DESC"]],
          attributes: ["id", "date", "status", "createdAt"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["firstName", "lastName"],
            },
          ],
        }),
      ])

    const activities = [
      ...recentChantiers.map((c) => ({
        type: "chantier",
        date: c.createdAt,
        label: c.name,
        status: c.status,
      })),
      ...recentDevis.map((d) => ({
        type: "devis",
        date: d.createdAt,
        label: d.reference,
        status: d.status,
        amount: d.total,
      })),
      ...recentFactures.map((f) => ({
        type: "facture",
        date: f.createdAt,
        label: f.reference,
        status: f.status,
        amount: f.total,
      })),
      ...recentPresences.map((p) => ({
        type: "presence",
        date: p.createdAt,
        label: p.user
          ? `${p.user.firstName} ${p.user.lastName}`
          : null,
        status: p.status,
      })),
    ]

    activities.sort((a, b) => new Date(b.date) - new Date(a.date))

    res.json({
      success: true,
      data: { activities: activities.slice(0, limitNum) },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching recent activities",
      error: error.message,
    })
  }
}

/* =====================================================
   📈 FINANCIAL CHART
===================================================== */
export const getFinancialChart = async (req, res) => {
  try {
    const period = req.query.period || "month"
    const today = new Date()

    const days =
      period === "week" ? 7 : period === "year" ? 365 : 30

    const startDate = new Date(
      today.getTime() - days * 24 * 60 * 60 * 1000,
    )

    const factures = await Facture.findAll({
      where: {
        status: "paid",
        paymentDate: {
          [Op.between]: [startDate, today],
        },
      },
      attributes: ["paymentDate", "total"],
      order: [["paymentDate", "ASC"]],
    })

    const chart = factures.reduce((acc, f) => {
      const date = f.paymentDate.toISOString().split("T")[0]
      const found = acc.find((i) => i.date === date)

      if (found) {
        found.revenue += Number(f.total)
      } else {
        acc.push({ date, revenue: Number(f.total) })
      }

      return acc
    }, [])

    res.json({
      success: true,
      data: { chart },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching financial chart data",
      error: error.message,
    })
  }
}

/* =====================================================
   🚧 CHANTIERS PROGRESS
===================================================== */
export const getChantiersProgress = async (req, res) => {
  try {
    const chantiers = await Chantier.findAll({
      where: {
        status: { [Op.in]: ["planned", "in_progress"] },
      },
      attributes: [
        "id",
        "reference",
        "name",
        "progress",
        "budget",
        "actualCost",
        "startDate",
        "endDate",
      ],
      order: [["startDate", "DESC"]],
      limit: 10,
    })

    res.json({
      success: true,
      data: { chantiers },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching chantiers progress",
      error: error.message,
    })
  }
}

export default {
  getDashboardStats,
  getRecentActivities,
  getFinancialChart,
  getChantiersProgress,
}
