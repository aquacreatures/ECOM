import { Router } from 'express'
import { CouponModel } from '../models/Coupon.mjs'
import { requireDb } from '../config/db.mjs'
import { requireAdmin } from '../middleware/auth.mjs'

const router = Router()

function formatCoupon(doc) {
  return {
    id: doc._id.toString(),
    code: doc.code,
    discountPct: doc.discountPct,
    minOrder: doc.minOrder,
    active: doc.active,
    usageCount: doc.usageCount,
    createdAt: doc.createdAt,
  }
}

// Public: validate promo code at checkout
router.post('/validate', requireDb, async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase()
  const subtotal = Number(req.body?.subtotal || 0)
  if (!code) return res.status(400).json({ error: 'Enter a promo code.' })

  const coupon = await CouponModel.findOne({ code, active: true }).lean()
  if (!coupon) return res.status(404).json({ error: 'Invalid or expired promo code.' })
  if (subtotal < coupon.minOrder) {
    return res.status(400).json({
      error: `Minimum order of ₹${coupon.minOrder} required for ${coupon.code}.`,
    })
  }
  const discountAmount = Math.round((subtotal * coupon.discountPct) / 100)
  return res.json({
    code: coupon.code,
    discountPct: coupon.discountPct,
    discountAmount,
  })
})

// Admin: list coupons
router.get('/', requireDb, requireAdmin, async (_req, res) => {
  const coupons = await CouponModel.find().sort({ createdAt: -1 }).lean()
  return res.json(coupons.map(formatCoupon))
})

// Admin: create coupon
router.post('/', requireDb, requireAdmin, async (req, res) => {
  try {
    const code = String(req.body?.code || '').trim().toUpperCase()
    const discountPct = Number(req.body?.discountPct || 0)
    const minOrder = Math.max(0, Number(req.body?.minOrder || 0))
    if (!code || discountPct < 1 || discountPct > 90) {
      return res.status(400).json({ error: 'Code and discount (1–90%) are required.' })
    }
    const exists = await CouponModel.exists({ code })
    if (exists) return res.status(409).json({ error: 'Coupon code already exists.' })

    const created = await CouponModel.create({ code, discountPct, minOrder, active: true })
    return res.status(201).json(formatCoupon(created))
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to create coupon' })
  }
})

// Admin: toggle active
router.patch('/:id', requireDb, requireAdmin, async (req, res) => {
  const updated = await CouponModel.findByIdAndUpdate(
    req.params.id,
    { active: Boolean(req.body?.active) },
    { new: true },
  ).lean()
  if (!updated) return res.status(404).json({ error: 'Coupon not found' })
  return res.json(formatCoupon(updated))
})

// Admin: delete coupon
router.delete('/:id', requireDb, requireAdmin, async (req, res) => {
  await CouponModel.findByIdAndDelete(req.params.id)
  return res.json({ ok: true })
})

export default router
