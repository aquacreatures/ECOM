import { Router } from 'express'
import { ProductModel } from '../models/Product.mjs'
import { requireDb } from '../config/db.mjs'
import { requireAdmin } from '../middleware/auth.mjs'

const router = Router()

router.get('/', requireDb, async (_req, res) => {
  const products = await ProductModel.find().sort({ id: 1 }).lean()
  return res.json(products)
})

router.post('/', requireDb, requireAdmin, async (req, res) => {
  const last = await ProductModel.findOne().sort({ id: -1 }).lean()
  const nextId = (last?.id ?? 0) + 1
  const created = await ProductModel.create({ ...req.body, id: nextId })
  return res.status(201).json(created)
})

router.put('/:id', requireDb, requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  const updated = await ProductModel.findOneAndUpdate({ id }, req.body, { new: true }).lean()
  if (!updated) return res.status(404).json({ error: 'Product not found' })
  return res.json(updated)
})

router.delete('/:id', requireDb, requireAdmin, async (req, res) => {
  const id = Number(req.params.id)
  await ProductModel.deleteOne({ id })
  return res.json({ ok: true })
})

export default router
