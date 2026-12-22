import { Router } from 'express'
import { NewsletterModel } from '../models/NewsletterSubscriber.mjs'
import { requireDb } from '../config/db.mjs'

const router = Router()

router.post('/', requireDb, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required.' })
  }
  await NewsletterModel.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true })
  return res.status(201).json({ ok: true })
})

export default router
