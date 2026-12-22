import { Router } from 'express'
import { UserModel } from '../models/User.mjs'
import { OrderModel } from '../models/Order.mjs'
import { NewsletterModel } from '../models/NewsletterSubscriber.mjs'
import { requireDb } from '../config/db.mjs'
import { requireAdmin } from '../middleware/auth.mjs'

const router = Router()

router.get('/', requireDb, requireAdmin, async (_req, res) => {
  const [users, orders, subscribers] = await Promise.all([
    UserModel.find({ role: 'customer' }).sort({ createdAt: -1 }).lean(),
    OrderModel.find().lean(),
    NewsletterModel.find().sort({ createdAt: -1 }).lean(),
  ])

  const orderStats = new Map()
  for (const order of orders) {
    const email = String(order.customer?.email || '').trim().toLowerCase()
    if (!email) continue
    const prev = orderStats.get(email) || { count: 0, spent: 0 }
    orderStats.set(email, {
      count: prev.count + 1,
      spent: prev.spent + (order.total || 0),
    })
  }

  return res.json({
    customers: users.map((u) => {
      const stats = orderStats.get(u.email) || { count: 0, spent: 0 }
      return {
        id: u._id.toString(),
        fullName: u.fullName,
        email: u.email,
        phone: u.phone || '',
        orderCount: stats.count,
        totalSpent: stats.spent,
        createdAt: u.createdAt,
      }
    }),
    subscribers: subscribers.map((s) => ({
      id: s._id.toString(),
      email: s.email,
      createdAt: s.createdAt,
    })),
  })
})

export default router
