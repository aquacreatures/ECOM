import { Router } from 'express'
import { OrderModel } from '../models/Order.mjs'
import { ProductModel } from '../models/Product.mjs'
import { CouponModel } from '../models/Coupon.mjs'
import { requireDb } from '../config/db.mjs'
import { requireAdmin } from '../middleware/auth.mjs'

const router = Router()

function formatOrder(o) {
  return {
    id: o._id.toString(),
    orderNumber: o.orderNumber,
    createdAt: o.createdAt,
    customer: o.customer,
    items: o.items,
    subtotal: o.subtotal,
    discount: o.discount || 0,
    couponCode: o.couponCode || '',
    shipping: o.shipping,
    tax: o.tax,
    total: o.total,
    status: o.status,
  }
}

router.get('/', requireDb, requireAdmin, async (_req, res) => {
  const orders = await OrderModel.find().sort({ createdAt: -1 }).limit(100).lean()
  return res.json(orders.map(formatOrder))
})

router.post('/', requireDb, async (req, res) => {
  try {
    const { customer, items, couponCode } = req.body || {}
    if (!customer?.name || !customer?.email || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Customer details and cart items are required.' })
    }

    const dbProducts = await ProductModel.find({
      id: { $in: items.map((i) => Number(i.productId)) },
    }).lean()
    const map = new Map(dbProducts.map((p) => [p.id, p]))

    let subtotal = 0
    const normalizedItems = items.map((item) => {
      const prod = map.get(Number(item.productId))
      const price = prod ? prod.price : Number(item.price || 0)
      const quantity = Math.max(1, Number(item.quantity || 1))
      subtotal += price * quantity
      return {
        productId: Number(item.productId),
        name: prod ? prod.name : String(item.name || 'Plant'),
        price,
        quantity,
      }
    })

    let discount = 0
    let appliedCode = ''
    if (couponCode) {
      const code = String(couponCode).trim().toUpperCase()
      const coupon = await CouponModel.findOne({ code, active: true })
      if (coupon && subtotal >= coupon.minOrder) {
        discount = Math.round((subtotal * coupon.discountPct) / 100)
        appliedCode = coupon.code
        coupon.usageCount += 1
        await coupon.save()
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discount)
    const shipping = discountedSubtotal >= 999 ? 0 : 79
    const tax = Math.round(discountedSubtotal * 0.05)
    const total = discountedSubtotal + shipping + tax
    const orderNumber = `AQ-${Date.now().toString().slice(-6)}`

    const order = await OrderModel.create({
      orderNumber,
      customer,
      items: normalizedItems,
      subtotal,
      discount,
      couponCode: appliedCode,
      shipping,
      tax,
      total,
      status: 'paid',
    })

    // Decrement stock in MongoDB Atlas
    for (const item of normalizedItems) {
      await ProductModel.updateOne(
        { id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      )
    }

    return res.status(201).json({ orderNumber: order.orderNumber, total: order.total })
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to create order' })
  }
})

router.patch('/:id', requireDb, requireAdmin, async (req, res) => {
  const updated = await OrderModel.findByIdAndUpdate(
    req.params.id,
    { status: req.body?.status },
    { new: true },
  ).lean()
  if (!updated) return res.status(404).json({ error: 'Order not found' })
  return res.json(formatOrder(updated))
})

export default router
