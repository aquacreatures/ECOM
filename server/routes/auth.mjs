import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { UserModel } from '../models/User.mjs'
import { requireDb } from '../config/db.mjs'
import { formatUser, requireAuth, signToken } from '../middleware/auth.mjs'

const router = Router()

router.post('/register', requireDb, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const fullName = String(req.body?.fullName || '').trim()
    const phone = String(req.body?.phone || '').trim()
    const password = String(req.body?.password || '')

    if (!fullName || !email || password.length < 6) {
      return res.status(400).json({ error: 'Full name, email, and 6+ character password are required.' })
    }

    const exists = await UserModel.exists({ email })
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await UserModel.create({
      email,
      fullName,
      phone,
      passwordHash,
      role: 'customer',
    })

    return res.status(201).json({ token: signToken(user), user: formatUser(user) })
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Registration failed' })
  }
})

router.post('/login', requireDb, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const user = await UserModel.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }
    return res.json({ token: signToken(user), user: formatUser(user) })
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Login failed' })
  }
})

router.get('/me', requireDb, requireAuth, async (req, res) => {
  const user = await UserModel.findById(req.auth.sub)
  if (!user) return res.status(404).json({ error: 'User not found' })
  return res.json({ user: formatUser(user) })
})

export default router
